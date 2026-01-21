// src/modules/navigation/navigation.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room } from '../../entities_temp/room.entity';
import { Building } from '../../entities_temp/building.entity';

// Exportez les interfaces depuis le service (pas besoin de fichier dto séparé)
export interface NavigationStep {
  instruction: string;
  distance: string;
  type: 'WALK' | 'STAIRS' | 'EXIT' | 'ENTER' | 'ARRIVAL';
  coordinates?: [number, number]; // [longitude, latitude]
  floor?: number;
  building?: string;
  icon?: string;
  color?: string;
}

export interface VisualDirectionsResponse {
  success: boolean;
  from: string;
  to: string;
  totalDistance: string;
  estimatedTime: string;
  steps: NavigationStep[];
  mapData: {
    center: [number, number];
    zoom: number;
    bounds: [[number, number], [number, number]];
    markers: Array<{
      position: [number, number];
      label: string;
      color: string;
      type: 'start' | 'end' | 'intermediate';
    }>;
    polyline?: string;
  };
  details: {
    fromBuilding: string;
    toBuilding: string;
    fromFloor: number;
    toFloor: number;
  };
}

export interface DirectionsResponse {
  success: boolean;
  from: string;
  to: string;
  totalDistance: string;
  estimatedTime: string;
  steps: NavigationStep[];
  details: {
    fromBuilding: string;
    toBuilding: string;
    fromFloor: number;
    toFloor: number;
  };
  message?: string;
}

@Injectable()
export class NavigationService {
  constructor(
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    @InjectRepository(Building)
    private buildingRepository: Repository<Building>,
  ) {}

  async getDirections(fromCode: string, toCode: string): Promise<DirectionsResponse> {
    try {
      const fromRoom = await this.findRoom(fromCode);
      const toRoom = await this.findRoom(toCode);

      if (!fromRoom || !toRoom) {
        return {
          success: false,
          message: 'Salle(s) non trouvée(s)',
          from: fromCode,
          to: toCode,
          totalDistance: '0m',
          estimatedTime: '0min',
          steps: [],
          details: {
            fromBuilding: '',
            toBuilding: '',
            fromFloor: 0,
            toFloor: 0
          }
        };
      }

      const steps = this.generateSimpleDirections(fromRoom, toRoom);
      
      return {
        success: true,
        from: fromRoom.code,
        to: toRoom.code,
        totalDistance: this.calculateTotalDistance(steps),
        estimatedTime: this.calculateEstimatedTime(steps),
        steps: steps,
        details: {
          fromBuilding: fromRoom.floor.building.code,
          toBuilding: toRoom.floor.building.code,
          fromFloor: fromRoom.floor.floorNumber,
          toFloor: toRoom.floor.floorNumber,
        }
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur de navigation',
        from: fromCode,
        to: toCode,
        totalDistance: '0m',
        estimatedTime: '0min',
        steps: [],
        details: {
          fromBuilding: '',
          toBuilding: '',
          fromFloor: 0,
          toFloor: 0
        }
      };
    }
  }

  async getVisualDirections(fromCode: string, toCode: string): Promise<VisualDirectionsResponse> {
    try {
      const fromRoom = await this.findRoom(fromCode);
      const toRoom = await this.findRoom(toCode);

      if (!fromRoom || !toRoom) {
        return {
          success: false,
          from: fromCode,
          to: toCode,
          totalDistance: '0m',
          estimatedTime: '0min',
          steps: [],
          mapData: {
            center: [0, 0],
            zoom: 15,
            bounds: [[0, 0], [0, 0]],
            markers: []
          },
          details: {
            fromBuilding: '',
            toBuilding: '',
            fromFloor: 0,
            toFloor: 0
          }
        };
      }

      const steps = this.generateVisualDirections(fromRoom, toRoom);
      const mapData = this.generateMapData(fromRoom, toRoom, steps);
      
      return {
        success: true,
        from: fromRoom.code,
        to: toRoom.code,
        totalDistance: this.calculateTotalDistance(steps),
        estimatedTime: this.calculateEstimatedTime(steps),
        steps: steps,
        mapData: mapData,
        details: {
          fromBuilding: fromRoom.floor.building.code,
          toBuilding: toRoom.floor.building.code,
          fromFloor: fromRoom.floor.floorNumber,
          toFloor: toRoom.floor.floorNumber,
        }
      };
    } catch (error) {
      console.error('Error in getVisualDirections:', error);
      return {
        success: false,
        from: fromCode,
        to: toCode,
        totalDistance: '0m',
        estimatedTime: '0min',
        steps: [],
        mapData: {
          center: [0, 0],
          zoom: 15,
          bounds: [[0, 0], [0, 0]],
          markers: []
        },
        details: {
          fromBuilding: '',
          toBuilding: '',
          fromFloor: 0,
          toFloor: 0
        }
      };
    }
  }

  async findNearest(code: string) {
    try {
      const room = await this.findRoom(code);

      if (!room) {
        return { success: false, message: 'Salle non trouvée' };
      }

      const nearestRooms = await this.findRoomsNearLocation(room.coordinates);

      return {
        success: true,
        from: room.code,
        nearest: nearestRooms.slice(0, 5)
      };
    } catch (error) {
      return { success: false, message: 'Erreur de recherche' };
    }
  }

  private async findRoom(code: string): Promise<Room | null> {
    return await this.roomRepository.findOne({ 
      where: { code: code.toUpperCase() },
      relations: ['floor', 'floor.building']
    });
  }

  private generateSimpleDirections(fromRoom: Room, toRoom: Room): NavigationStep[] {
    const steps: NavigationStep[] = [];
    
    // Point de départ
    steps.push({
      instruction: `Départ: ${fromRoom.name} (${fromRoom.code})`,
      distance: '0m',
      type: 'WALK',
      icon: '📍',
      color: '#10B981'
    });
    
    if (fromRoom.floor.building.code === toRoom.floor.building.code) {
      if (fromRoom.floor.floorNumber === toRoom.floor.floorNumber) {
        steps.push({
          instruction: `Marchez dans le couloir vers ${toRoom.code}`,
          distance: '50m',
          type: 'WALK',
          icon: '🚶',
          color: '#3B82F6'
        });
      } else {
        steps.push({
          instruction: `Prenez ${fromRoom.floor.floorNumber < toRoom.floor.floorNumber ? "l'ascenseur" : "les escaliers"} jusqu'au ${toRoom.floor.description}`,
          distance: '0m',
          type: 'STAIRS',
          icon: '🔼',
          color: '#8B5CF6'
        });
        steps.push({
          instruction: `Cherchez la salle ${toRoom.code}`,
          distance: '30m',
          type: 'WALK',
          icon: '🚶',
          color: '#3B82F6'
        });
      }
    } else {
      steps.push({
        instruction: `Sortez du bâtiment ${fromRoom.floor.building.code}`,
        distance: '20m',
        type: 'EXIT',
        icon: '🚪',
        color: '#F59E0B'
      });
      steps.push({
        instruction: `Dirigez-vous vers le bâtiment ${toRoom.floor.building.code}`,
        distance: '80m',
        type: 'WALK',
        icon: '🏃',
        color: '#3B82F6'
      });
      steps.push({
        instruction: `Entrez dans le bâtiment ${toRoom.floor.building.code}`,
        distance: '20m',
        type: 'ENTER',
        icon: '🚪',
        color: '#F59E0B'
      });
    }
    
    // Arrivée
    steps.push({
      instruction: `Arrivée: ${toRoom.name} (${toRoom.code})`,
      distance: '0m',
      type: 'ARRIVAL',
      icon: '🎯',
      color: '#EF4444'
    });

    return steps;
  }

  private generateVisualDirections(fromRoom: Room, toRoom: Room): NavigationStep[] {
    const steps: NavigationStep[] = [];
    const fromCoords = fromRoom.coordinates.coordinates as [number, number];
    const toCoords = toRoom.coordinates.coordinates as [number, number];
    
    // Étape 1: Départ avec coordonnées
    steps.push({
      instruction: `Départ: ${fromRoom.name} (${fromRoom.code})`,
      distance: '0m',
      type: 'WALK',
      coordinates: fromCoords,
      floor: fromRoom.floor.floorNumber,
      building: fromRoom.floor.building.code,
      icon: '📍',
      color: '#10B981'
    });
    
    // Logique de navigation avec coordonnées
    if (fromRoom.floor.building.code === toRoom.floor.building.code) {
      if (fromRoom.floor.floorNumber === toRoom.floor.floorNumber) {
        // Même bâtiment, même étage
        steps.push({
          instruction: `Marchez vers ${toRoom.code}`,
          distance: this.calculateDistance(fromCoords, toCoords) + 'm',
          type: 'WALK',
          coordinates: toCoords,
          floor: fromRoom.floor.floorNumber,
          building: fromRoom.floor.building.code,
          icon: '🚶',
          color: '#3B82F6'
        });
      } else {
        // Même bâtiment, étage différent
        steps.push({
          instruction: `Prenez ${fromRoom.floor.floorNumber < toRoom.floor.floorNumber ? "l'ascenseur" : "les escaliers"} jusqu'au ${toRoom.floor.description}`,
          distance: '0m',
          type: 'STAIRS',
          floor: toRoom.floor.floorNumber,
          building: fromRoom.floor.building.code,
          icon: '🔼',
          color: '#8B5CF6'
        });
        
        steps.push({
          instruction: `Cherchez la salle ${toRoom.code}`,
          distance: '30m',
          type: 'WALK',
          coordinates: toCoords,
          floor: toRoom.floor.floorNumber,
          building: fromRoom.floor.building.code,
          icon: '🚶',
          color: '#3B82F6'
        });
      }
    } else {
      // Bâtiments différents
      const buildingExit = this.calculateBuildingExit(fromRoom);
      const buildingEntrance = this.calculateBuildingEntrance(toRoom);
      
      steps.push({
        instruction: `Sortez du bâtiment ${fromRoom.floor.building.code}`,
        distance: '20m',
        type: 'EXIT',
        coordinates: buildingExit,
        floor: 0,
        building: fromRoom.floor.building.code,
        icon: '🚪',
        color: '#F59E0B'
      });
      
      steps.push({
        instruction: `Dirigez-vous vers le bâtiment ${toRoom.floor.building.code}`,
        distance: this.calculateDistance(buildingExit, buildingEntrance) + 'm',
        type: 'WALK',
        coordinates: buildingEntrance,
        building: 'EXTERIEUR',
        icon: '🏃',
        color: '#3B82F6'
      });
      
      steps.push({
        instruction: `Entrez dans le bâtiment ${toRoom.floor.building.code}`,
        distance: '20m',
        type: 'ENTER',
        coordinates: buildingEntrance,
        floor: 0,
        building: toRoom.floor.building.code,
        icon: '🚪',
        color: '#F59E0B'
      });
      
      if (toRoom.floor.floorNumber > 0) {
        steps.push({
          instruction: `Montez jusqu'au ${toRoom.floor.description}`,
          distance: '0m',
          type: 'STAIRS',
          floor: toRoom.floor.floorNumber,
          building: toRoom.floor.building.code,
          icon: '🔼',
          color: '#8B5CF6'
        });
      }
    }
    
    // Étape finale: Arrivée
    steps.push({
      instruction: `Arrivée: ${toRoom.name} (${toRoom.code})`,
      distance: '0m',
      type: 'ARRIVAL',
      coordinates: toCoords,
      floor: toRoom.floor.floorNumber,
      building: toRoom.floor.building.code,
      icon: '🎯',
      color: '#EF4444'
    });

    return steps;
  }

  private generateMapData(
    fromRoom: Room, 
    toRoom: Room, 
    steps: NavigationStep[]
  ) {
    const fromCoords = fromRoom.coordinates.coordinates as [number, number];
    const toCoords = toRoom.coordinates.coordinates as [number, number];
    
    // Calcul du centre de la carte
    const center: [number, number] = [
      (fromCoords[0] + toCoords[0]) / 2,
      (fromCoords[1] + toCoords[1]) / 2
    ];
    
    // Calcul des limites
    const bounds: [[number, number], [number, number]] = [
      [
        Math.min(fromCoords[0], toCoords[0]) - 0.001,
        Math.min(fromCoords[1], toCoords[1]) - 0.001
      ],
      [
        Math.max(fromCoords[0], toCoords[0]) + 0.001,
        Math.max(fromCoords[1], toCoords[1]) + 0.001
      ]
    ];
    
    // Marqueurs
    const markers = [
      {
        position: fromCoords,
        label: 'Départ',
        color: '#10B981',
        type: 'start' as const
      },
      {
        position: toCoords,
        label: 'Arrivée',
        color: '#EF4444',
        type: 'end' as const
      }
    ];
    
    // Points intermédiaires pour le tracé
    const intermediatePoints = steps
      .filter(step => step.coordinates)
      .map(step => step.coordinates!);
    
    // Génération d'un polyline simple (pour Leaflet/Google Maps)
    const polyline = intermediatePoints.length > 0 
      ? this.encodePolyline(intermediatePoints)
      : undefined;
    
    return {
      center,
      zoom: 17,
      bounds,
      markers,
      polyline
    };
  }

  private calculateDistance(coord1: [number, number], coord2: [number, number]): number {
    // Distance approximative en mètres (formule de Haversine simplifiée)
    const R = 6371000; // Rayon de la Terre en mètres
    const dLat = this.toRad(coord2[1] - coord1[1]);
    const dLon = this.toRad(coord2[0] - coord1[0]);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(this.toRad(coord1[1])) * Math.cos(this.toRad(coord2[1])) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c);
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private calculateBuildingExit(room: Room): [number, number] {
    // Sortie approximative du bâtiment (nord du point)
    const coords = room.coordinates.coordinates as [number, number];
    return [coords[0] + 0.0001, coords[1] + 0.0001];
  }

  private calculateBuildingEntrance(room: Room): [number, number] {
    // Entrée approximative du bâtiment (sud du point)
    const coords = room.coordinates.coordinates as [number, number];
    return [coords[0] - 0.0001, coords[1] - 0.0001];
  }

  private calculateTotalDistance(steps: NavigationStep[]): string {
    const total = steps.reduce((sum, step) => {
      const distance = parseInt(step.distance) || 0;
      return sum + distance;
    }, 0);
    return total > 1000 ? `${(total/1000).toFixed(1)}km` : `${total}m`;
  }

  private calculateEstimatedTime(steps: NavigationStep[]): string {
    const totalDistance = steps.reduce((sum, step) => {
      const distance = parseInt(step.distance) || 0;
      return sum + distance;
    }, 0);
    
    // Vitesse moyenne de marche: 5 km/h = 83 m/min
    const minutes = Math.ceil(totalDistance / 83);
    
    if (minutes < 60) {
      return `${minutes} min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return remainingMinutes > 0 
        ? `${hours}h${remainingMinutes}min` 
        : `${hours}h`;
    }
  }

  private encodePolyline(points: [number, number][]): string {
    // Encodage simple pour Google Maps/Leaflet
    return points.map(p => `${p[1]},${p[0]}`).join('|');
  }

  private async findRoomsNearLocation(coordinates: any, type?: string): Promise<any[]> {
    const query = this.roomRepository
      .createQueryBuilder('room')
      .leftJoinAndSelect('room.floor', 'floor')
      .leftJoinAndSelect('floor.building', 'building')
      .addSelect(
        `ST_Distance(room.coordinates::geography, 
          ST_SetSRID(ST_MakePoint(${coordinates.coordinates[0]}, ${coordinates.coordinates[1]}), 4326)::geography)`,
        'distance'
      )
      .orderBy('distance', 'ASC')
      .limit(10);

    if (type) {
      query.where('room.type = :type', { type });
    }

    return await query.getRawMany();
  }
}
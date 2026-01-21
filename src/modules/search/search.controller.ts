import { Controller, Get, Query } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room } from '../../entities_temp/room.entity';
import { Building } from '../../entities_temp/building.entity';
import { Department } from '../../entities_temp/department.entity';
import { Service } from '../../entities_temp/service.entity';

@Controller('search')
export class SearchController {
  constructor(
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    @InjectRepository(Building)
    private buildingRepository: Repository<Building>,
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
    @InjectRepository(Service)
    private serviceRepository: Repository<Service>,
  ) {}

  @Get()
  async searchAll(@Query('q') query: string) {
    if (!query || query.length < 2) {
      return {
        success: false,
        message: 'Requête trop courte (minimum 2 caractères)'
      };
    }

    try {
      const [rooms, buildings, departments, services] = await Promise.all([
        this.searchRooms(query),
        this.searchBuildings(query),
        this.searchDepartments(query),
        this.searchServices(query),
      ]);

      return {
        success: true,
        query: query,
        results: {
          rooms: rooms.length,
          buildings: buildings.length,
          departments: departments.length,
          services: services.length,
        },
        data: {
          rooms,
          buildings,
          departments,
          services,
        }
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur de recherche'
      };
    }
  }

  private async searchRooms(query: string): Promise<any[]> {
    return await this.roomRepository
      .createQueryBuilder('room')
      .leftJoinAndSelect('room.floor', 'floor')
      .leftJoinAndSelect('floor.building', 'building')
      .where('room.code ILIKE :query', { query: `%${query}%` })
      .orWhere('room.name ILIKE :query', { query: `%${query}%` })
      .orWhere('room.description ILIKE :query', { query: `%${query}%` })
      .limit(10)
      .getMany();
  }

  private async searchBuildings(query: string): Promise<any[]> {
    return await this.buildingRepository
      .createQueryBuilder('building')
      .where('building.code ILIKE :query', { query: `%${query}%` })
      .orWhere('building.name ILIKE :query', { query: `%${query}%` })
      .orWhere('building.description ILIKE :query', { query: `%${query}%` })
      .limit(5)
      .getMany();
  }

  private async searchDepartments(query: string): Promise<any[]> {
    return await this.departmentRepository
      .createQueryBuilder('department')
      .where('department.code ILIKE :query', { query: `%${query}%` })
      .orWhere('department.name ILIKE :query', { query: `%${query}%` })
      .orWhere('department.description ILIKE :query', { query: `%${query}%` })
      .limit(5)
      .getMany();
  }

  private async searchServices(query: string): Promise<any[]> {
    return await this.serviceRepository
      .createQueryBuilder('service')
      .leftJoinAndSelect('service.room', 'room')
      .where('service.name ILIKE :query', { query: `%${query}%` })
      .orWhere('service.description ILIKE :query', { query: `%${query}%` })
      .orWhere('service.contactPerson ILIKE :query', { query: `%${query}%` })
      .limit(5)
      .getMany();
  }
}
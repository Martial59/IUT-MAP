import { Controller, Get, Param } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room } from '../../entities_temp/room.entity';

@Controller('rooms')
export class RoomController {
  constructor(
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
  ) {}

  @Get()
  async findAll() {
    try {
      const rooms = await this.roomRepository.find({
        relations: ['floor', 'floor.building'],
        order: { code: 'ASC' }
      });
      return {
        success: true,
        count: rooms.length,
        data: rooms
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur lors de la récupération des salles'
      };
    }
  }

  @Get(':code')
  async findOne(@Param('code') code: string) {
    try {
      const room = await this.roomRepository.findOne({ 
        where: { code: code.toUpperCase() },
        relations: ['floor', 'floor.building']
      });
      
      if (!room) {
        return {
          success: false,
          message: `Salle ${code} non trouvée`
        };
      }
      
      return {
        success: true,
        data: room
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur serveur'
      };
    }
  }

  @Get('search/:query')
  async search(@Param('query') query: string) {
    try {
      const rooms = await this.roomRepository
        .createQueryBuilder('room')
        .leftJoinAndSelect('room.floor', 'floor')
        .leftJoinAndSelect('floor.building', 'building')
        .where('room.code ILIKE :query', { query: `%${query}%` })
        .orWhere('room.name ILIKE :query', { query: `%${query}%` })
        .getMany();
      
      return {
        success: true,
        count: rooms.length,
        data: rooms
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur de recherche'
      };
    }
  }

  @Get('building/:buildingCode')
  async findByBuilding(@Param('buildingCode') buildingCode: string) {
    try {
      const rooms = await this.roomRepository
        .createQueryBuilder('room')
        .leftJoinAndSelect('room.floor', 'floor')
        .leftJoinAndSelect('floor.building', 'building')
        .where('building.code = :code', { code: buildingCode.toUpperCase() })
        .orderBy('room.code', 'ASC')
        .getMany();
      
      return {
        success: true,
        count: rooms.length,
        data: rooms
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur serveur'
      };
    }
  }
}
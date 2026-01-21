import { Controller, Get, Param } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Building } from '../../entities_temp/building.entity';

@Controller('buildings')
export class BuildingController {
  constructor(
    @InjectRepository(Building)
    private buildingRepository: Repository<Building>,
  ) {}

  @Get()
  async findAll() {
    try {
      const buildings = await this.buildingRepository.find({
        order: { code: 'ASC' }
      });
      return {
        success: true,
        count: buildings.length,
        data: buildings
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur lors de la récupération des bâtiments'
      };
    }
  }

  @Get(':code')
  async findOne(@Param('code') code: string) {
    try {
      const building = await this.buildingRepository.findOne({ 
        where: { code: code.toUpperCase() }
      });
      
      if (!building) {
        return {
          success: false,
          message: `Bâtiment ${code} non trouvé`
        };
      }
      
      return {
        success: true,
        data: building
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
      const buildings = await this.buildingRepository
        .createQueryBuilder('building')
        .where('building.code ILIKE :query', { query: `%${query}%` })
        .orWhere('building.name ILIKE :query', { query: `%${query}%` })
        .getMany();
      
      return {
        success: true,
        count: buildings.length,
        data: buildings
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur de recherche'
      };
    }
  }
}
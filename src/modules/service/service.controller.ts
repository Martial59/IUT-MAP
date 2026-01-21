import { Controller, Get, Param } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service, ServiceType } from '../../entities_temp/service.entity'; // Import ServiceType

@Controller('services')
export class ServiceController {
  constructor(
    @InjectRepository(Service)
    private serviceRepository: Repository<Service>,
  ) {}

  @Get()
  async findAll() {
    try {
      const services = await this.serviceRepository.find({
        relations: ['room'],
        order: { name: 'ASC' }
      });
      return {
        success: true,
        count: services.length,
        data: services
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur serveur'
      };
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    try {
      const service = await this.serviceRepository.findOne({ 
        where: { id },
        relations: ['room']
      });
      
      if (!service) {
        return {
          success: false,
          message: `Service non trouvé`
        };
      }
      
      return {
        success: true,
        data: service
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur serveur'
      };
    }
  }

  @Get('type/:type')
  async findByType(@Param('type') type: string) {
    try {
      // Convert the string parameter to ServiceType enum
      const serviceType = type.toUpperCase() as ServiceType;
      
      const services = await this.serviceRepository.find({
        where: { type: serviceType },
        relations: ['room'],
        order: { name: 'ASC' }
      });
      
      return {
        success: true,
        count: services.length,
        data: services
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur serveur'
      };
    }
  }
}
// src/modules/service/service.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service, ServiceType } from '../../entities_temp/service.entity'; // Import ServiceType aussi

@Injectable()
export class ServiceService {
  constructor(
    @InjectRepository(Service)
    private serviceRepository: Repository<Service>,
  ) {}

  async findAll() {
    return await this.serviceRepository.find({
      relations: ['room'],
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string) {
    return await this.serviceRepository.findOne({
      where: { id },
      relations: ['room'],
    });
  }

  async findByType(type: string) {
    // Convertir en ServiceType enum
    const serviceType = type.toUpperCase() as ServiceType;
    
    return await this.serviceRepository.find({
      where: { type: serviceType },
      relations: ['room'],
      order: { name: 'ASC' },
    });
  }
}
// src/modules/department/department.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from '../../entities_temp/department.entity';

@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
  ) {}

  async findAll() {
    return await this.departmentRepository.find({
      relations: ['headOfDepartment', 'officeRoom'],
      order: { code: 'ASC' }
    });
  }

  async findByCode(code: string) {
    return await this.departmentRepository.findOne({
      where: { code: code.toUpperCase() },
      relations: ['headOfDepartment', 'officeRoom', 'members']
    });
  }
}
import { Controller, Get, Param } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from '../../entities_temp/department.entity';

@Controller('departments')
export class DepartmentController {
  constructor(
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
  ) {}

  @Get()
  async findAll() {
    try {
      const departments = await this.departmentRepository.find({
        relations: ['headOfDepartment', 'officeRoom'],
        order: { code: 'ASC' }
      });
      return {
        success: true,
        count: departments.length,
        data: departments
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur serveur'
      };
    }
  }

  @Get(':code')
  async findOne(@Param('code') code: string) {
    try {
      const department = await this.departmentRepository.findOne({ 
        where: { code: code.toUpperCase() },
        relations: ['headOfDepartment', 'officeRoom', 'members']
      });
      
      if (!department) {
        return {
          success: false,
          message: `Département ${code} non trouvé`
        };
      }
      
      return {
        success: true,
        data: department
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur serveur'
      };
    }
  }
}
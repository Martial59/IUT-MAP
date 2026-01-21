import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DepartmentController } from './department.controller';
import { DepartmentService } from './department.service'; // Si vous le créez
import { Department } from '../../entities_temp/department.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Department]),
  ],
  controllers: [DepartmentController],
  providers: [DepartmentService], // Ajoutez si vous créez le service
})
export class DepartmentModule {}
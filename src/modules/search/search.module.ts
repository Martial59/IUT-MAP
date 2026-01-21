import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Room } from '../../entities_temp/room.entity';
import { Building } from '../../entities_temp/building.entity';
import { Department } from '../../entities_temp/department.entity';
import { Service } from '../../entities_temp/service.entity';
import { SearchController } from './search.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Room, Building, Department, Service])],
  controllers: [SearchController],
})
export class SearchModule {}
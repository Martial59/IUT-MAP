// src/modules/navigation/navigation.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NavigationController } from './navigation.controller';
import { NavigationService } from './navigation.service';
import { Room } from '../../entities_temp/room.entity';
import { Building } from '../../entities_temp/building.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Room, Building]),
  ],
  controllers: [NavigationController],
  providers: [NavigationService],
  exports: [NavigationService],
})
export class NavigationModule {}
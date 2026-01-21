import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { IsString, IsNumber, IsBoolean, IsOptional } from 'class-validator';
import { Floor } from './floor.entity';
import type { Point } from 'geojson';

@Entity()
export class Building {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @IsString()
  code: string; // Ex: 'A', 'B', 'C'

  @Column()
  @IsString()
  name: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  description: string;

 
  @Column({
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326
  })
  location: Point;

  @Column({ default: 1 })
  @IsNumber()
  floorCount: number;

  @Column({ default: true })
  @IsBoolean()
  isActive: boolean;

  @OneToMany(() => Floor, floor => floor.building)
  floors: Floor[];

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}
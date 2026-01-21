import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { IsEnum, IsNumber, IsString, IsOptional } from 'class-validator';
import { Floor } from './floor.entity';
import type { Point, Polygon } from 'geojson';

export enum RoomType {
  CLASSROOM = 'CLASSROOM',
  LAB = 'LAB',
  OFFICE = 'OFFICE',
  LIBRARY = 'LIBRARY',
  AMPHITHEATER = 'AMPHITHEATER',
  MEETINGROOM = 'MEETINGROOM',
  CAFETERIA = 'CAFETERIA',
  TOILET = 'TOILET',
  ELEVATOR = 'ELEVATOR',
  STAIRS = 'STAIRS',
  STADIUM = 'STADIUM',
  HOSPITAL= 'HOSPITAL',
  EXIT = 'EXIT'
}

@Entity()
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Floor, floor => floor.rooms, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'floorId' })
  floor: Floor;

  @Column()
  floorId: string;

  @Column({ unique: true })
  @IsString()
  code: string; // Ex: 'A201', 'B104'

  @Column()
  @IsString()
  name: string; // Ex: 'Salle Informatique 1'

  @Column({
    type: 'enum',
    enum: RoomType,
    default: RoomType.CLASSROOM
  })
  @IsEnum(RoomType)
  type: RoomType;

  @Column({ nullable: true })
  @IsOptional()
  @IsNumber()
  capacity: number;

  // ✅ COLONNE POSTGIS POUR LES COORDONNÉES
  @Column({
    type: 'geometry',
    spatialFeatureType: 'Point', // ou 'Polygon' selon le besoin
    srid: 4326,
    nullable: true
  })
  coordinates: Point | Polygon;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { IsNumber, IsString, IsOptional } from 'class-validator';
import { Building } from './building.entity';
import { Room } from './room.entity';

@Entity()
export class Floor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Building, building => building.floors, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'buildingId' })
  building: Building;

  @Column()
  buildingId: string;

  @Column()
  @IsNumber()
  floorNumber: number; // 0=RDC, 1=1er étage, -1=Sous-sol

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  floorMapUrl: string; // URL de l'image/plan de l'étage

  @Column({ type: 'json', nullable: true })
  @IsOptional()
  floorSchema: any; // Structure vectorielle

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  description: string;

  @OneToMany(() => Room, room => room.floor)
  rooms: Room[];

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}
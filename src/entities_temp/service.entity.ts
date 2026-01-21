import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { IsString, IsEnum, IsOptional } from 'class-validator';
import { Room } from './room.entity';

export enum ServiceType {
  ACADEMIC = 'ACADEMIC',
  ADMINISTRATIVE = 'ADMINISTRATIVE',
  LOGISTIC = 'LOGISTIC',
  SOCIAL = 'SOCIAL',
  HOSPITAL = 'HOSPITAL',
}

@Entity()
export class Service {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @IsString()
  name: string;

  @Column({
    type: 'enum',
    enum: ServiceType,
    default: ServiceType.ADMINISTRATIVE
  })
  @IsEnum(ServiceType)
  type: ServiceType;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  description: string;

  @ManyToOne(() => Room, { nullable: true })
  @JoinColumn({ name: 'roomId' })
  room: Room;

  @Column({ nullable: true })
  roomId: string | null;  // ✅ CORRECTION : ajoute | null

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  openingHours: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  contactPerson: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  contactPhone: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}
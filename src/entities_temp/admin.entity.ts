import { Entity, PrimaryColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { IsString, IsBoolean, IsOptional } from 'class-validator';
import { User } from './user.entity';

@Entity()
export class Admin {
  @PrimaryColumn()
  userId: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'json', nullable: true })
  @IsOptional()
  permissions: {
    canManageUsers: boolean;
    canManageRooms: boolean;
    canManageBuildings: boolean;
    canManageFloors: boolean;
    canManageDepartments: boolean;
    canManageServices: boolean;
    canViewAnalytics: boolean;
    canSendNotifications: boolean;
  };

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  department: string; // Service d'affectation

  @Column({ default: true })
  @IsBoolean()
  canManageUsers: boolean;

  @Column({ default: true })
  @IsBoolean()
  canManageRooms: boolean;

  @Column({ default: true })
  @IsBoolean()
  canManageEvents: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
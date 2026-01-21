import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { IsString, IsEmail, IsPhoneNumber, IsOptional } from 'class-validator';
import { User } from './user.entity';
import { Room } from './room.entity';

@Entity()
export class Department {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @IsString()
  name: string; // Ex: 'Informatique', 'GEA'

  @Column({ unique: true })
  @IsString()
  code: string; // Ex: 'INFO', 'GEA'

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  description: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'headOfDepartmentId' })
  headOfDepartment: User;

  @Column({ nullable: true })
  headOfDepartmentId: string | null;

  @ManyToOne(() => Room, { nullable: true })
  @JoinColumn({ name: 'officeRoomId' })
  officeRoom: Room;

  @Column({ nullable: true })
  officeRoomId: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsEmail()
  contactEmail: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  contactPhone: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => User, user => user.department)
  members: User[];

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
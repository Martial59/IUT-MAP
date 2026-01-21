import { Entity, PrimaryGeneratedColumn, Column, OneToMany, OneToOne, ManyToOne } from 'typeorm';
import { IsEmail, IsString, IsEnum, IsBoolean, IsOptional } from 'class-validator';
import { Route } from './route.entity';
import { Notification } from './notification.entity';
import { Department } from './department.entity';

export enum UserRole {
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER',
  STAFF = 'STAFF',
  ADMIN = 'ADMIN',
  VISITOR = 'VISITOR'
}

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @IsEmail()
  email: string;

  @Column()
  @IsString()
  passwordHash: string;

  @Column()
  @IsString()
  firstName: string;

  @Column()
  @IsString()
  lastName: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.STUDENT
  })
  @IsEnum(UserRole)
  role: UserRole;

  @Column({ default: false })
  @IsBoolean()
  isVerified: boolean;

  // Relations
  @OneToMany(() => Route, route => route.user)
  routes: Route[];

  @OneToMany(() => Notification, notification => notification.user)
  notifications: Notification[];

  @ManyToOne(() => Department, department => department.members, { nullable: true })
  department: Department;

  @Column({ nullable: true })
  departmentId: string;

 // @OneToOne(
  //  () => {
      // Import dynamique pour éviter la dépendance circulaire
    //  const { Admin } = require('./admin.entity');
    //  return Admin;
    //},
    //(admin: any) => admin.user, // Utiliser 'any' temporairement
   // { nullable: true }
 // )
  //adminProfile: any; 

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  @IsOptional()
  lastLogin: Date;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  phoneNumber: string;

  @Column({ type: 'json', nullable: true })
  @IsOptional()
  preferences: any;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  avatarUrl: string;

  @Column({ default: true })
  isActive: boolean;
}
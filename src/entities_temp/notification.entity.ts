import {Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { IsString, IsEnum, IsBoolean,IsOptional } from "class-validator";
import {User} from './user.entity';

export enum NotificationType {
  SYSTEM = 'SYSTEM',
  NAVIGATION = 'NAVIGATION',
  EVENT = 'EVENT',
  SECURITY = 'SECURITY'
}

export enum NotificationPriority{
    LOW = 'LOW',
    MEDIUM = 'MEDIUM',
    HIGH = 'HIGH'
}

@Entity()
export class Notification{
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User, user => user.notifications , {onDelete: 'CASCADE'})
    @JoinColumn({name : 'userId'})
    user: User;

    @Column()
    userId : string;

    @Column({
        type: 'enum',
        enum: NotificationType,
        default: NotificationType.SYSTEM 
    })
    @IsEnum(NotificationType)
    type:NotificationType ;

    @Column()
    @IsString()
    title : string;

    @Column('text')
    @IsString()
    message: string;

    @Column({type: 'json', nullable:true})
    @IsOptional()
    data: any;

    @Column({ default : false})
    @IsBoolean()
    isRead: Boolean;

    @Column({ type : 'timestamp', default : () => 'CURRENT_TIMESTAMP'})
    createdAt: Date;

    @Column({type:'timestamp', nullable:true})
    @IsOptional()
    expiresAt:Date;

    @Column({
        type:'enum',
        enum : NotificationPriority,
        default: NotificationPriority.MEDIUM
    })
    @IsEnum(NotificationPriority)
    priority : NotificationPriority;

    @Column({nullable : true})
    @IsOptional()
    @IsString()
    actionUrl : string;
}

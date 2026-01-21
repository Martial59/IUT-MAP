import {Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn} from 'typeorm';
import { IsNumber, IsOptional } from 'class-validator';
import {User} from './user.entity';
import {Room} from './room.entity';
import type { Point,LineString } from 'geojson';


@Entity()
export class Route{
@PrimaryGeneratedColumn('uuid')
id: string;

@ManyToOne(() => User, user => user.routes)
@JoinColumn({name : 'userId'})
user: User;

@Column()
userId: string;

@Column({
    type:'geometry',
    spatialFeatureType: 'Point',
    srid:4326
})
startPoint: Point;

@Column({
    type:'geometry',
    spatialFeatureType:'Point',
    srid: 4326
})
endPoint : Point;

@ManyToOne(() => Room, {nullable:true})
@JoinColumn({name : 'startRoomId'})
startRoom : Room;

@Column({nullable:true})
startRoomId: string;

@ManyToOne(() => Room, {nullable:true})
@JoinColumn({name : 'endRoomId'})
endRoom: Room;

@Column()
endRoomId: string;

@Column({
    type:'geometry',
    spatialFeatureType:'LineString',
    srid:4326,
    nullable:true
})
pathCoordinates: LineString;

@Column({type:'json', nullable:true})
@IsOptional()
instructions:{
    steps: Array<{
        order: number;
        instruction:string;
        distance:number;
        estimatedTime: number;
        type:'walk' | 'stairs' | 'elevator' | 'turn' ;
        coordinates: Point;
    }>;
    totalSteps: number;
};

@Column('decimal', {precision : 10, scale:2})
@IsNumber()
distanceMeters: number;

@Column('int')
@IsNumber()
estimatedTimeSeconds: number;

@Column({ default: false})
isCompleted: boolean;

@Column({type: 'timestamp', default:() => 'CURRENT_TIMESTAMP'})
 startedAt: Date;

@Column({type:'timestamp', nullable:true})
@IsOptional()
completedAt:Date;

@Column({ type: 'json', nullable: true })
@IsOptional()
metadata: any;

}
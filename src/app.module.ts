import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Importez vos contrôleurs
import { NavigationController } from './modules/navigation/navigation.controller';
import { ServiceController } from './modules/service/service.controller';

// Importez vos services si vous en avez
import { NavigationService } from './modules/navigation/navigation.service';
import { ServiceService } from './modules/service/service.service';
import { AuthModule } from './modules/auth/auth.module';
import { BuildingModule } from './modules/building/buildings.module';
import {DepartmentModule} from './modules/department/department.module';
import {RoomModule} from './modules/room/room.module';

// Vos entités
import { User } from './entities_temp/user.entity';
import { Building } from './entities_temp/building.entity';
import { Floor } from './entities_temp/floor.entity';
import { Room } from './entities_temp/room.entity';
import { Department } from './entities_temp/department.entity';
import { Service } from './entities_temp/service.entity';
import { Route } from './entities_temp/route.entity';
import { Notification } from './entities_temp/notification.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5433,
      username: 'postgres',
      password: '246810',
      database: 'iutmap',
      entities: [
        User,
        Building,
        Floor,
        Room,
        Department,
        Service,
        Route,
        Notification,
      ],
      synchronize: true,
      logging: true,
      ssl: false,


    }),
     AuthModule,
     BuildingModule,
     DepartmentModule,
     RoomModule,

     
    // Pour utiliser les repositories dans les services
    TypeOrmModule.forFeature([
      User,
      Building,
      Floor,
      Room,
      Department,
      Service,
      Route,
      Notification,
    ]),
    
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET', 'fallback-secret'),
        signOptions: {
          expiresIn: configService.get('JWT_EXPIRATION', '24h'),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [
    AppController,
    NavigationController, // Ajouté
    ServiceController,    // Ajouté
  ],
  providers: [
    AppService,
    NavigationService,    // Si vous en avez un
    ServiceService,       // Si vous en avez un
  ],
})
export class AppModule {}
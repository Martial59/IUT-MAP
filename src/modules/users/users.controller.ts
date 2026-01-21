import { Controller, Get } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities_temp/user.entity';

@Controller('users')
export class UserController {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  @Get()
  async findAll() {
    try {
      const users = await this.userRepository.find({
        select: ['id', 'email', 'firstName', 'lastName', 'role', 'isActive'],
        order: { lastName: 'ASC' }
      });
      
      return {
        success: true,
        count: users.length,
        data: users
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erreur serveur'
      };
    }
  }

  @Get('me')
  async getCurrentUser() {
    return {
      success: true,
      data: {
        id: 'simulated-user-id',
        email: 'admin@iut-map.cm',
        firstName: 'Admin',
        lastName: 'IUT',
        role: 'ADMIN',
        message: 'Simulation - À implémenter avec authentification'
      }
    };
  }
}
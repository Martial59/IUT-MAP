// src/modules/auth/auth.service.ts
import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../../entities_temp/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { email } });
    
    // Note : votre colonne s'appelle 'passwordHash', pas 'password'
    if (user && await bcrypt.compare(password, user.passwordHash)) {
      const { passwordHash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    
    if (!user) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    const payload = { 
      sub: user.id, 
      email: user.email, 
      role: user.role 
    };
    
    // Mettre à jour la date de dernière connexion
    await this.userRepository.update(user.id, { lastLogin: new Date() });
    
    return {
      success: true,
      message: 'Connexion réussie',
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }

  async register(registerDto: RegisterDto) {
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await this.userRepository.findOne({ 
      where: { email: registerDto.email } 
    });
    
    if (existingUser) {
      throw new ConflictException('Cet email est déjà utilisé');
    }

    // Hasher le mot de passe (dans passwordHash, pas password)
    const passwordHash = await bcrypt.hash(registerDto.password, 10);
    
    // Créer l'utilisateur
    const user = this.userRepository.create({
      email: registerDto.email,
      passwordHash: passwordHash, // Note: 'passwordHash', pas 'password'
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      role: UserRole.STUDENT, // Par défaut
      isVerified: false,
      isActive: true,
    });
    
    await this.userRepository.save(user);
    
    const payload = { 
      sub: user.id, 
      email: user.email, 
      role: user.role 
    };
    
    return {
      success: true,
      message: 'Inscription réussie',
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }

  async getProfile(userId: string) {
    const user = await this.userRepository.findOne({ 
      where: { id: userId }
    });
    
    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }
    
    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}
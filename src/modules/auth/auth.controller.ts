// src/modules/auth/auth.controller.ts
import { Controller, Post, Body, Get, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';

// Créons des DTOs simples pour tester
export class LoginDto {
  email: string;
  password: string;
}

export class RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

// Guard simplifié pour tester
export class JwtAuthGuard {
  canActivate() {
    return true; // Toujours autoriser pour le test
  }
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Req() req) {
    return this.authService.getProfile(req.user?.userId || 'test-id');
  }

  @UseGuards(JwtAuthGuard)
  @Get('check')
  async checkAuth(@Req() req) {
    return {
      authenticated: true,
      user: req.user || { userId: 'test', email: 'test@test.com', role: 'USER' },
      message: 'Authentification valide'
    };
  }
}
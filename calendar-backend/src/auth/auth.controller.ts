import { Controller, Post, Body, Get, Headers, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('me')
  async getCurrentUser(@Headers('authorization') authorization: string) {
    if (!authorization || !authorization.startsWith('Bearer mock-token-')) {
      throw new UnauthorizedException('Invalid token');
    }

    // Extract user ID from mock token
    const token = authorization.replace('Bearer ', '');
    const userId = parseInt(token.split('-')[2]);
    
    if (!userId) {
      throw new UnauthorizedException('Invalid token format');
    }

    return this.authService.getCurrentUser(userId);
  }
}
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { LoginResponseDto } from './dto/login-response.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async login(input: LoginDto): Promise<LoginResponseDto> {
    const user = await this.usersService.validateCredentials(
      input.email,
      input.password,
    );
    if (!user) throw new UnauthorizedException('Invalid credentials');

    return { access_token: await this.jwtService.signAsync({ sub: user.id }) };
  }
}

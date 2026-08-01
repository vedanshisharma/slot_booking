import { Injectable, BadRequestException, UnauthorizedException, HttpException, HttpStatus } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { UsersService } from '../users/user.service';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService, private readonly jwt: JwtService) {}

  private formatError(message: string, errors: any[] = []) {
    return { success: false, statusCode: 400, message, errors };
  }

  async register(dto: RegisterDto) {
    const { email, password, role, name } = dto;

    // validate role
    if (!Object.values(Role).includes(role)) {
      throw new HttpException(this.formatError('Invalid role', ['role']), HttpStatus.BAD_REQUEST);
    }

    const existing = await this.usersService.findByEmail(email);
    if (existing) {
      throw new HttpException(this.formatError('Email already in use', ['email']), HttpStatus.BAD_REQUEST);
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await this.usersService.createUser({ email, password: hashed, role, name: name ?? '' });

    return { success: true, message: 'Registered successfully', data: user };
  }

  async validateUser(email: string, pass: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) return null;
    const matched = await bcrypt.compare(pass, (user as any).password);
    if (!matched) return null;
    // remove password
    // @ts-ignore
    delete (user as any).password;
    return user;
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new HttpException({ success: false, statusCode: 401, message: 'Invalid credentials', errors: [] }, HttpStatus.UNAUTHORIZED);
    }

    const matched = await bcrypt.compare(dto.password, (user as any).password);
    if (!matched) {
      throw new HttpException({ success: false, statusCode: 401, message: 'Invalid credentials', errors: [] }, HttpStatus.UNAUTHORIZED);
    }

    const payload = { sub: user.id, role: user.role };
    const accessToken = this.jwt.sign(payload);

    // hide password
    // @ts-ignore
    delete (user as any).password;

    return { success: true, message: 'Login successful', data: { accessToken, user } };
  }
}

import { Controller, Get, Patch, Body } from '@nestjs/common';
import { UsersService } from './user.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Both OWNER and CUSTOMER can access their own profile
  @Roles(Role.OWNER, Role.CUSTOMER)
  @Get('profile')
  async getProfile(@CurrentUser() user: any) {
    // user is attached by JwtStrategy
    const found = await this.usersService.findById(user.id);
    return { success: true, message: 'Profile fetched', data: found };
  }

  @Roles(Role.OWNER, Role.CUSTOMER)
  @Patch('profile')
  async updateProfile(@CurrentUser() user: any, @Body() dto: UpdateProfileDto) {
    // If email being updated, ensure uniqueness
    if (dto.email && dto.email !== user.email) {
      const existing = await this.usersService.findByEmail(dto.email);
      if (existing) {
        return { success: false, statusCode: 400, message: 'Email already in use', errors: ['email'] };
      }
    }

    const updated = await this.usersService.updateUser(user.id, {
      email: dto.email,
      name: dto.name,
    });

    return { success: true, message: 'Profile updated', data: updated };
  }
}

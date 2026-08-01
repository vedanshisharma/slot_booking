import { Controller, Get, Patch, Body, Post } from '@nestjs/common';
import { BusinessService } from './business.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UpdateBusinessDto } from './dto/update-business.dto';
import { CreateBusinessDto } from './dto/create-business.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('business')
export class BusinessController {
  constructor(private readonly businessService: BusinessService) {}

  @Roles(Role.OWNER)
  @Get('profile')
  async getProfile(@CurrentUser() user: any) {
    const profile = await this.businessService.getProfileByOwner(user.id);
    if (!profile) {
      return { success: false, statusCode: 404, message: 'Business profile not found', errors: [] };
    }
    return { success: true, message: 'Business profile fetched', data: profile };
  }

  @Roles(Role.OWNER)
  @Post('profile')
  async createProfile(@CurrentUser() user: any, @Body() dto: CreateBusinessDto) {
    try {
      const created = await this.businessService.createProfile(user.id, {
        businessName: dto.businessName,
        phone: dto.phone,
        address: dto.address,
      });
      return { success: true, message: 'Business profile created', data: created };
    } catch (err: any) {
      return { success: false, statusCode: err.status || 400, message: err.message || 'Could not create business profile', errors: [] };
    }
  }

  // PATCH now only updates an existing profile
  @Roles(Role.OWNER)
  @Patch('profile')
  async updateProfile(@CurrentUser() user: any, @Body() dto: UpdateBusinessDto) {
    try {
      const updated = await this.businessService.updateProfile(user.id, {
        businessName: dto.businessName,
        phone: dto.phone,
        address: dto.address,
      });
      return { success: true, message: 'Business profile updated', data: updated };
    } catch (err: any) {
      if (err.status === 404 || err instanceof Error && err.message === 'Business profile not found') {
        return { success: false, statusCode: 404, message: 'Business profile not found', errors: [] };
      }
      return { success: false, statusCode: 400, message: err.message || 'Could not update business profile', errors: [] };
    }
  }
}

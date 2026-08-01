import { Controller, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { AvailabilityService } from './availability.service';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('availability')
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Roles(Role.OWNER)
  @Post()
  async create(@CurrentUser() user: any, @Body() dto: CreateAvailabilityDto) {
    try {
      const availability = await this.availabilityService.createAvailability(user.id, dto);
      return { success: true, message: 'Availability created', data: availability };
    } catch (err: any) {
      return { success: false, statusCode: err.status || 400, message: err.message || 'Could not create availability', errors: [] };
    }
  }

  @Roles(Role.OWNER)
  @Patch(':id')
  async update(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: UpdateAvailabilityDto) {
    try {
      const availability = await this.availabilityService.updateAvailability(user.id, id, dto);
      return { success: true, message: 'Availability updated', data: availability };
    } catch (err: any) {
      return { success: false, statusCode: err.status || 400, message: err.message || 'Could not update availability', errors: [] };
    }
  }

  @Roles(Role.OWNER)
  @Delete(':id')
  async delete(@CurrentUser() user: any, @Param('id') id: string) {
    try {
      const availability = await this.availabilityService.deleteAvailability(user.id, id);
      return { success: true, message: 'Availability deleted', data: availability };
    } catch (err: any) {
      return { success: false, statusCode: err.status || 400, message: err.message || 'Could not delete availability', errors: [] };
    }
  }
}

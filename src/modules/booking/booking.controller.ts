import { Controller, Get, Post, Body, Query, Param } from '@nestjs/common';
import { BookingService } from './booking.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('booking')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  // Viewing available slots is for customers
  @Roles(Role.CUSTOMER)
  @Get('available')
  async available(@Query('serviceId') serviceId?: string, @Query('date') date?: string) {
    try {
      const slots = await this.bookingService.viewAvailableSlots(serviceId, date);
      return { success: true, message: 'Available slots fetched', data: { slots } };
    } catch (err: any) {
      return { success: false, statusCode: err.status || 400, message: err.message || 'Could not fetch available slots', errors: [] };
    }
  }

  @Roles(Role.CUSTOMER)
  @Post()
  async book(@CurrentUser() user: any, @Body() dto: CreateBookingDto) {
    const booking = await this.bookingService.bookSlot(user.id, dto.serviceId, dto.bookingDate, dto.startTime);
    return { success: true, message: 'Booking created', data: booking };
  }

  @Roles(Role.CUSTOMER)
  @Post(':id/cancel')
  async cancel(@CurrentUser() user: any, @Param('id') id: string) {
    const cancelled = await this.bookingService.cancelBooking(user.id, id);
    return { success: true, message: 'Booking cancelled', data: cancelled };
  }

  @Roles(Role.CUSTOMER)
  @Get('my')
  async myBookings(@CurrentUser() user: any) {
    const list = await this.bookingService.listOwnBookings(user.id);
    return { success: true, message: 'Bookings fetched', data: list };
  }

  // OWNER endpoints
  @Roles(Role.OWNER)
  @Get('owner/upcoming')
  async ownerUpcoming(@CurrentUser() user: any) {
    const list = await this.bookingService.listUpcomingBookingsForOwner(user.id);
    return { success: true, message: 'Upcoming bookings fetched', data: list };
  }

  @Roles(Role.OWNER)
  @Post('owner/:id/complete')
  async ownerMarkComplete(@CurrentUser() user: any, @Param('id') id: string) {
    try {
      const res = await this.bookingService.markBookingCompleted(user.id, id);
      return { success: true, message: 'Booking marked completed', data: res };
    } catch (err: any) {
      return { success: false, statusCode: err.status || 400, message: err.message || 'Could not mark completed', errors: [] };
    }
  }

  @Roles(Role.OWNER)
  @Post('owner/:id/no-show')
  async ownerMarkNoShow(@CurrentUser() user: any, @Param('id') id: string) {
    try {
      const res = await this.bookingService.markBookingNoShow(user.id, id);
      return { success: true, message: 'Booking marked no-show', data: res };
    } catch (err: any) {
      return { success: false, statusCode: err.status || 400, message: err.message || 'Could not mark no-show', errors: [] };
    }
  }
}

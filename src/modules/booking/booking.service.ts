import { Injectable, BadRequestException, ForbiddenException, NotFoundException, ConflictException } from '@nestjs/common';
import { BookingRepository } from './repository/booking.repository';
import { Prisma, DayOfWeek } from '@prisma/client';

@Injectable()
export class BookingService {
  constructor(private readonly repo: BookingRepository) {}

  private timeToMinutes(t: string) {
    const [hh, mm] = t.split(':').map(Number);
    return hh * 60 + mm;
  }

  private minutesToTime(m: number) {
    const hh = Math.floor(m / 60).toString().padStart(2, '0');
    const mm = (m % 60).toString().padStart(2, '0');
    return `${hh}:${mm}`;
  }

  private getDayOfWeek(date: Date): DayOfWeek {
    const days = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'] as const;
    return days[date.getUTCDay()] as DayOfWeek;
  }

  async viewAvailableSlots(serviceId: string | undefined, dateStr: string | undefined) {
    if (!serviceId || serviceId.trim() === '') {
      throw new BadRequestException('serviceId is required');
    }
    if (!dateStr || dateStr.trim() === '') {
      throw new BadRequestException('date is required');
    }

    const service = await this.repo.getServiceById(serviceId);
    if (!service) throw new NotFoundException('Service not found');
    if (!service.isActive) throw new BadRequestException('Service is inactive');

    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('date must be a valid date');
    }

    const today = new Date();
    if (date < new Date(today.toDateString())) {
      // booking past date
      throw new BadRequestException('Cannot view slots for past date');
    }

    const day = this.getDayOfWeek(date);
    const availabilities = await this.repo.getAvailabilitiesForBusinessDay(service.businessId, day);
    if (!availabilities || availabilities.length === 0) return [];

    const bookings = await this.repo.getBookingsForServiceOnDate(serviceId, date);
    const bookedStartSet = new Set(bookings.map(b => b.startTime));

    const slots: string[] = [];
    const dur = service.duration;

    for (const a of availabilities) {
      const start = this.timeToMinutes(a.startTime);
      const end = this.timeToMinutes(a.endTime);
      for (let t = start; t + dur <= end; t += dur) {
        const slot = this.minutesToTime(t);
        // skip booked
        if (bookedStartSet.has(slot)) continue;
        // skip past time if date is today
        const now = new Date();
        const slotDateTime = new Date(date.toDateString() + ' ' + slot + ':00');
        if (slotDateTime <= now) continue;
        slots.push(slot);
      }
    }

    return slots;
  }

  async bookSlot(customerId: string, serviceId: string, dateStr: string, startTime: string) {
    const service = await this.repo.getServiceById(serviceId);
    if (!service) throw new NotFoundException('Service not found');
    if (!service.isActive) throw new BadRequestException('Service is inactive');

    const date = new Date(dateStr);
    const now = new Date();
    const slotDateTime = new Date(date.toDateString() + ' ' + startTime + ':00');
    if (slotDateTime <= now) throw new BadRequestException('Cannot book past date/time');

    // check availability
    const day = this.getDayOfWeek(date);
    const availabilities = await this.repo.getAvailabilitiesForBusinessDay(service.businessId, day);
    if (!availabilities || availabilities.length === 0) throw new BadRequestException('No availability for this day');

    const dur = service.duration;
    const startMin = this.timeToMinutes(startTime);
    const endMin = startMin + dur;
    let insideAvailability = false;
    for (const a of availabilities) {
      const aStart = this.timeToMinutes(a.startTime);
      const aEnd = this.timeToMinutes(a.endTime);
      if (startMin >= aStart && endMin <= aEnd) {
        insideAvailability = true;
        break;
      }
    }
    if (!insideAvailability) throw new BadRequestException('Requested slot outside availability');

    // check double booking (existing booking at same service/date/startTime)
    try {
      const booking = await this.repo.createBooking({ customerId, serviceId, bookingDate: date, startTime, endTime: this.minutesToTime(endMin) });
      return booking;
    } catch (err: any) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        // unique constraint failed -> double booking
        throw new ConflictException('Slot already booked');
      }
      throw err;
    }
  }

  async cancelBooking(customerId: string, bookingId: string) {
    const booking = await this.repo.findById(bookingId);
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId !== customerId) throw new ForbiddenException('Not booking owner');
    if (booking.status === 'COMPLETED') throw new BadRequestException('Completed booking cannot be cancelled');
    if (booking.status === 'NO_SHOW') throw new BadRequestException('No-show booking cannot be cancelled');

    const updated = await this.repo.updateStatus(bookingId, 'CANCELLED');
    return updated;
  }

  async listOwnBookings(customerId: string) {
    return this.repo.listByCustomer(customerId);
  }

  // OWNER specific flows
  async listUpcomingBookingsForOwner(ownerId: string) {
    const today = new Date();
    const fromDate = new Date(today.toDateString());
    return this.repo.listUpcomingForOwner(ownerId, fromDate);
  }

  async markBookingCompleted(ownerId: string, bookingId: string) {
    const booking = await this.repo.findByIdWithServiceAndBusiness(bookingId);
    if (!booking) throw new NotFoundException('Booking not found');
    if (!booking.service || !booking.service.business || (booking as any).service.business.ownerId !== ownerId) throw new ForbiddenException('Not owner of this booking');
    if (booking.status !== 'BOOKED') throw new BadRequestException('Only booked bookings can be marked completed');
    return this.repo.updateStatus(bookingId, 'COMPLETED');
  }

  async markBookingNoShow(ownerId: string, bookingId: string) {
    const booking = await this.repo.findByIdWithServiceAndBusiness(bookingId);
    if (!booking) throw new NotFoundException('Booking not found');
    if (!booking.service || !booking.service.business || (booking as any).service.business.ownerId !== ownerId) throw new ForbiddenException('Not owner of this booking');
    if (booking.status !== 'BOOKED') throw new BadRequestException('Only booked bookings can be marked no-show');
    return this.repo.updateStatus(bookingId, 'NO_SHOW');
  }
}

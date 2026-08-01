import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { Booking, Service as ServiceModel, Availability, BusinessProfile, DayOfWeek, BookingStatus } from '@prisma/client';

@Injectable()
export class BookingRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getServiceById(serviceId: string): Promise<ServiceModel | null> {
    return this.prisma.service.findUnique({ where: { id: serviceId } });
  }

  async getAvailabilitiesForBusinessDay(businessId: string, day: DayOfWeek): Promise<Availability[]> {
    return this.prisma.availability.findMany({ where: { businessId, day } });
  }

  async getBookingsForServiceOnDate(serviceId: string, bookingDate: Date): Promise<Booking[]> {
    return this.prisma.booking.findMany({ where: { serviceId, bookingDate } });
  }

  async createBooking(data: { customerId: string; serviceId: string; bookingDate: Date; startTime: string; endTime: string }) {
    return this.prisma.booking.create({ data });
  }

  async findById(id: string) {
    return this.prisma.booking.findUnique({ where: { id } });
  }

  async updateStatus(id: string, status: BookingStatus) {
    return this.prisma.booking.update({ where: { id }, data: { status } });
  }

  async listByCustomer(customerId: string) {
    return this.prisma.booking.findMany({ where: { customerId }, orderBy: { bookingDate: 'desc' } });
  }

  // Additional methods for owner flows
  async findByIdWithServiceAndBusiness(id: string) {
    return this.prisma.booking.findUnique({ where: { id }, include: { service: { include: { business: true } } } });
  }

  async listUpcomingForOwner(ownerId: string, fromDate: Date) {
    const bookings = await this.prisma.booking.findMany({ where: { bookingDate: { gte: fromDate } }, include: { service: { include: { business: true } } }, orderBy: { bookingDate: 'asc' } });
    // filter bookings where service.business.ownerId === ownerId
    return bookings.filter(b => b.service && (b as any).service.business && (b as any).service.business.ownerId === ownerId);
  }
}

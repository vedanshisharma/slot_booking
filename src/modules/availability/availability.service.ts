import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { AvailabilityRepository } from './repository/availability.repository';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';

@Injectable()
export class AvailabilityService {
  constructor(private readonly repo: AvailabilityRepository) {}

  private parseTime(value: string) {
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private validateTimeOrder(startTime: string, endTime: string) {
    const start = this.parseTime(startTime);
    const end = this.parseTime(endTime);
    if (start >= end) {
      throw new BadRequestException('startTime must be before endTime');
    }
    return { start, end };
  }

  private isOverlapping(start: number, end: number, existingStart: number, existingEnd: number) {
    return start < existingEnd && existingStart < end;
  }

  async createAvailability(ownerId: string, dto: CreateAvailabilityDto) {
    const business = await this.repo.findBusinessByOwner(ownerId);
    if (!business) throw new NotFoundException('Business profile not found');

    const { start, end } = this.validateTimeOrder(dto.startTime, dto.endTime);
    const existing = await this.repo.findByBusinessAndDay(business.id, dto.day);
    for (const availability of existing) {
      const existingStart = this.parseTime(availability.startTime);
      const existingEnd = this.parseTime(availability.endTime);
      if (this.isOverlapping(start, end, existingStart, existingEnd)) {
        throw new BadRequestException('Availability overlaps with existing availability');
      }
    }

    return this.repo.create({ businessId: business.id, day: dto.day, startTime: dto.startTime, endTime: dto.endTime });
  }

  async updateAvailability(ownerId: string, id: string, dto: UpdateAvailabilityDto) {
    const availability = await this.repo.findByIdWithBusiness(id);
    if (!availability) throw new NotFoundException('Availability not found');
    if (!availability.business || availability.business.ownerId !== ownerId) {
      throw new ForbiddenException('Not owner of this availability');
    }

    const day = dto.day ?? availability.day;
    const startTime = dto.startTime ?? availability.startTime;
    const endTime = dto.endTime ?? availability.endTime;
    const { start, end } = this.validateTimeOrder(startTime, endTime);

    const existing = await this.repo.findByBusinessAndDay(availability.businessId, day);
    for (const existingAvailability of existing) {
      if (existingAvailability.id === id) continue;
      const existingStart = this.parseTime(existingAvailability.startTime);
      const existingEnd = this.parseTime(existingAvailability.endTime);
      if (this.isOverlapping(start, end, existingStart, existingEnd)) {
        throw new BadRequestException('Availability overlaps with existing availability');
      }
    }

    return this.repo.update(id, { day, startTime, endTime });
  }

  async deleteAvailability(ownerId: string, id: string) {
    const availability = await this.repo.findByIdWithBusiness(id);
    if (!availability) throw new NotFoundException('Availability not found');
    if (!availability.business || availability.business.ownerId !== ownerId) {
      throw new ForbiddenException('Not owner of this availability');
    }

    return this.repo.delete(id);
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { Availability, BusinessProfile, DayOfWeek } from '@prisma/client';

@Injectable()
export class AvailabilityRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findBusinessByOwner(ownerId: string): Promise<BusinessProfile | null> {
    return this.prisma.businessProfile.findUnique({ where: { ownerId } });
  }

  async findById(id: string): Promise<Availability | null> {
    return this.prisma.availability.findUnique({ where: { id } });
  }

  async findByIdWithBusiness(id: string) {
    return this.prisma.availability.findUnique({ where: { id }, include: { business: true } });
  }

  async findByBusinessAndDay(businessId: string, day: DayOfWeek): Promise<Availability[]> {
    return this.prisma.availability.findMany({ where: { businessId, day } });
  }

  async create(data: { businessId: string; day: DayOfWeek; startTime: string; endTime: string }) {
    return this.prisma.availability.create({ data });
  }

  async update(id: string, data: Partial<{ day: DayOfWeek; startTime: string; endTime: string }>) {
    return this.prisma.availability.update({ where: { id }, data });
  }

  async delete(id: string) {
    return this.prisma.availability.delete({ where: { id } });
  }
}

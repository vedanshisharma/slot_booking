import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { BusinessProfile } from '@prisma/client';

@Injectable()
export class BusinessRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByOwnerId(ownerId: string): Promise<BusinessProfile | null> {
    return this.prisma.businessProfile.findUnique({ where: { ownerId } });
  }

  async create(data: { ownerId: string; businessName: string; phone?: string; address?: string }): Promise<BusinessProfile> {
    return this.prisma.businessProfile.create({ data });
  }

  async updateByOwnerId(ownerId: string, data: Partial<{ businessName: string; phone: string; address: string }>): Promise<BusinessProfile> {
    return this.prisma.businessProfile.update({ where: { ownerId }, data });
  }
}

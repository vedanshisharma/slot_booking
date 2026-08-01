import { Injectable, NotFoundException, HttpException, HttpStatus } from '@nestjs/common';
import { BusinessRepository } from './repository/business.repository';
import { BusinessProfile } from '@prisma/client';

@Injectable()
export class BusinessService {
  constructor(private readonly repo: BusinessRepository) {}

  async getProfileByOwner(ownerId: string): Promise<BusinessProfile | null> {
    return this.repo.findByOwnerId(ownerId);
  }

  async createProfile(ownerId: string, data: { businessName: string; phone?: string; address?: string }) {
    const existing = await this.repo.findByOwnerId(ownerId);
    if (existing) {
      throw new HttpException({ success: false, statusCode: 400, message: 'Business profile already exists', errors: [] }, HttpStatus.BAD_REQUEST);
    }
    // create requires businessName — caller should validate
    return this.repo.create({ ownerId, businessName: data.businessName, phone: data.phone, address: data.address });
  }

  async updateProfile(ownerId: string, data: { businessName?: string; phone?: string; address?: string }) {
    const existing = await this.repo.findByOwnerId(ownerId);
    if (!existing) throw new NotFoundException('Business profile not found');
    return this.repo.updateByOwnerId(ownerId, data);
  }
}

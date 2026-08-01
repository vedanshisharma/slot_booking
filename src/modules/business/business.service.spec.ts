import { BusinessService } from './business.service';
import { BusinessRepository } from './repository/business.repository';
import { BusinessProfile } from '@prisma/client';
import { NotFoundException, HttpException } from '@nestjs/common';

const mockProfile = {
  id: 'bp1',
  ownerId: 'owner1',
  businessName: 'My Shop',
  phone: '123',
  address: 'Addr',
  createdAt: new Date(),
  updatedAt: new Date(),
} as unknown as BusinessProfile;

describe('BusinessService', () => {
  let service: BusinessService;
  let repo: Partial<Record<keyof BusinessRepository, jest.Mock>>;

  beforeEach(() => {
    repo = {
      findByOwnerId: jest.fn(),
      create: jest.fn(),
      updateByOwnerId: jest.fn(),
    };

    service = new BusinessService(repo as unknown as BusinessRepository);
  });

  describe('getProfileByOwner', () => {
    it('returns profile when found', async () => {
      (repo.findByOwnerId as jest.Mock).mockResolvedValue(mockProfile);
      const res = await service.getProfileByOwner('owner1');
      expect(res).toBe(mockProfile);
      expect(repo.findByOwnerId).toHaveBeenCalledWith('owner1');
    });
  });

  describe('createProfile', () => {
    it('throws when profile exists', async () => {
      (repo.findByOwnerId as jest.Mock).mockResolvedValue(mockProfile);
      await expect(service.createProfile('owner1', { businessName: 'X' })).rejects.toBeInstanceOf(HttpException);
    });

    it('creates when profile does not exist', async () => {
      (repo.findByOwnerId as jest.Mock).mockResolvedValue(null);
      (repo.create as jest.Mock).mockResolvedValue(mockProfile);
      const res = await service.createProfile('owner1', { businessName: 'X' });
      expect(repo.create).toHaveBeenCalledWith({ ownerId: 'owner1', businessName: 'X', phone: undefined, address: undefined });
      expect(res).toBe(mockProfile);
    });
  });

  describe('updateProfile', () => {
    it('throws NotFoundException when missing', async () => {
      (repo.findByOwnerId as jest.Mock).mockResolvedValue(null);
      await expect(service.updateProfile('owner1', { businessName: 'Y' })).rejects.toBeInstanceOf(NotFoundException);
    });

    it('updates when exists', async () => {
      (repo.findByOwnerId as jest.Mock).mockResolvedValue(mockProfile);
      (repo.updateByOwnerId as jest.Mock).mockResolvedValue({ ...mockProfile, businessName: 'Y' });
      const res = await service.updateProfile('owner1', { businessName: 'Y' });
      expect(repo.updateByOwnerId).toHaveBeenCalledWith('owner1', { businessName: 'Y', phone: undefined, address: undefined });
      expect(res.businessName).toBe('Y');
    });
  });
});

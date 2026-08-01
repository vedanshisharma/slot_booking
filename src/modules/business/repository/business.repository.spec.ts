import { BusinessRepository } from './business.repository';
import { BusinessProfile } from '@prisma/client';

const mockProfile = {
  id: 'bp1',
  ownerId: 'owner1',
  businessName: 'My Shop',
  phone: '123',
  address: 'Addr',
  createdAt: new Date(),
  updatedAt: new Date(),
} as unknown as BusinessProfile;

describe('BusinessRepository', () => {
  let repo: BusinessRepository;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      businessProfile: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
    };
    repo = new BusinessRepository(mockPrisma as any);
  });

  it('findByOwnerId calls prisma with correct where', async () => {
    (mockPrisma.businessProfile.findUnique as jest.Mock).mockResolvedValue(mockProfile);
    const res = await repo.findByOwnerId('owner1');
    expect(mockPrisma.businessProfile.findUnique).toHaveBeenCalledWith({ where: { ownerId: 'owner1' } });
    expect(res).toBe(mockProfile);
  });

  it('create calls prisma.create with provided data', async () => {
    (mockPrisma.businessProfile.create as jest.Mock).mockResolvedValue(mockProfile);
    const data = { ownerId: 'owner1', businessName: 'X', phone: 'p', address: 'a' };
    const res = await repo.create(data);
    expect(mockPrisma.businessProfile.create).toHaveBeenCalledWith({ data });
    expect(res).toBe(mockProfile);
  });

  it('updateByOwnerId calls prisma.update with correct where and data', async () => {
    const updated = { ...mockProfile, businessName: 'Updated' } as BusinessProfile;
    (mockPrisma.businessProfile.update as jest.Mock).mockResolvedValue(updated);
    const res = await repo.updateByOwnerId('owner1', { businessName: 'Updated' });
    expect(mockPrisma.businessProfile.update).toHaveBeenCalledWith({ where: { ownerId: 'owner1' }, data: { businessName: 'Updated' } });
    expect(res).toBe(updated);
  });

  it('propagates errors from prisma', async () => {
    (mockPrisma.businessProfile.create as jest.Mock).mockRejectedValue(new Error('boom'));
    await expect(repo.create({ ownerId: 'owner1', businessName: 'X' })).rejects.toThrow('boom');
  });
});

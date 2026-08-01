import { BusinessController } from './business.controller';
import { BusinessService } from './business.service';
import { NotFoundException, HttpException } from '@nestjs/common';

const mockProfile = {
  id: 'bp1',
  ownerId: 'owner1',
  businessName: 'My Shop',
  phone: '123',
  address: 'Addr',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('BusinessController', () => {
  let controller: BusinessController;
  let service: Partial<Record<keyof BusinessService, jest.Mock>>;
  const user = { id: 'owner1', role: 'OWNER' } as any;

  beforeEach(() => {
    service = {
      getProfileByOwner: jest.fn(),
      createProfile: jest.fn(),
      updateProfile: jest.fn(),
    };
    controller = new BusinessController(service as unknown as BusinessService);
  });

  describe('getProfile', () => {
    it('returns 404 envelope when profile missing', async () => {
      (service.getProfileByOwner as jest.Mock).mockResolvedValue(null);
      const res = await controller.getProfile(user);
      expect(res).toEqual({ success: false, statusCode: 404, message: 'Business profile not found', errors: [] });
    });

    it('returns profile when found', async () => {
      (service.getProfileByOwner as jest.Mock).mockResolvedValue(mockProfile);
      const res = await controller.getProfile(user);
      expect(res).toEqual({ success: true, message: 'Business profile fetched', data: mockProfile });
    });
  });

  describe('createProfile', () => {
    it('creates profile and returns success envelope', async () => {
      (service.createProfile as jest.Mock).mockResolvedValue(mockProfile);
      const res = await controller.createProfile(user, { businessName: 'X' } as any);
      expect(res).toEqual({ success: true, message: 'Business profile created', data: mockProfile });
    });

    it('returns formatted error when service throws', async () => {
      (service.createProfile as jest.Mock).mockRejectedValue(new HttpException({ success: false, statusCode: 400, message: 'exists', errors: [] }, 400));
      const res = await controller.createProfile(user, { businessName: 'X' } as any);
      expect(res).toEqual({ success: false, statusCode: 400, message: 'exists', errors: [] });
    });
  });

  describe('updateProfile', () => {
    it('returns success envelope on update', async () => {
      (service.updateProfile as jest.Mock).mockResolvedValue({ ...mockProfile, businessName: 'New' });
      const res = await controller.updateProfile(user, { businessName: 'New' } as any);
      expect(res).toEqual({ success: true, message: 'Business profile updated', data: { ...mockProfile, businessName: 'New' } });
    });

    it('returns 404 envelope when not found', async () => {
      (service.updateProfile as jest.Mock).mockRejectedValue(new NotFoundException('Business profile not found'));
      const res = await controller.updateProfile(user, { businessName: 'New' } as any);
      expect(res).toEqual({ success: false, statusCode: 404, message: 'Business profile not found', errors: [] });
    });

    it('returns 400 envelope when other error', async () => {
      (service.updateProfile as jest.Mock).mockRejectedValue(new Error('boom'));
      const res = await controller.updateProfile(user, { businessName: 'New' } as any);
      expect(res).toEqual({ success: false, statusCode: 400, message: 'Could not update business profile', errors: [] });
    });
  });
});

import { UsersController } from './user.controller';
import { UsersService } from './user.service';

const mockUser = {
  id: 'u1',
  name: 'Alice',
  email: 'a@x.com',
  role: 'CUSTOMER',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('UsersController', () => {
  let controller: UsersController;
  let service: Partial<Record<keyof UsersService, jest.Mock>>;
  const currentUser = { id: 'u1', email: 'a@x.com', role: 'CUSTOMER' } as any;

  beforeEach(() => {
    service = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      updateUser: jest.fn(),
    };
    controller = new UsersController(service as unknown as UsersService);
  });

  describe('getProfile', () => {
    it('returns profile fetched envelope', async () => {
      (service.findById as jest.Mock).mockResolvedValue(mockUser);
      const res = await controller.getProfile(currentUser);
      expect(service.findById).toHaveBeenCalledWith('u1');
      expect(res).toEqual({ success: true, message: 'Profile fetched', data: mockUser });
    });
  });

  describe('updateProfile', () => {
    it('returns error envelope when new email already exists', async () => {
      const dto = { email: 'other@x.com', name: 'Alice2' } as any;
      (service.findByEmail as jest.Mock).mockResolvedValue({ id: 'u2' } as any);
      const res = await controller.updateProfile(currentUser, dto);
      expect(service.findByEmail).toHaveBeenCalledWith('other@x.com');
      expect(res).toEqual({ success: false, statusCode: 400, message: 'Email already in use', errors: ['email'] });
    });

    it('updates when email unchanged', async () => {
      const dto = { email: 'a@x.com', name: 'Alice2' } as any;
      (service.updateUser as jest.Mock).mockResolvedValue({ ...mockUser, name: 'Alice2' });
      const res = await controller.updateProfile(currentUser, dto);
      expect(service.findByEmail).not.toHaveBeenCalled();
      expect(service.updateUser).toHaveBeenCalledWith('u1', { email: 'a@x.com', name: 'Alice2' });
      expect(res).toEqual({ success: true, message: 'Profile updated', data: { ...mockUser, name: 'Alice2' } });
    });

    it('updates when email changed and not taken', async () => {
      const dto = { email: 'new@x.com', name: 'AliceNew' } as any;
      (service.findByEmail as jest.Mock).mockResolvedValue(null);
      (service.updateUser as jest.Mock).mockResolvedValue({ ...mockUser, email: 'new@x.com', name: 'AliceNew' });
      const res = await controller.updateProfile(currentUser, dto);
      expect(service.findByEmail).toHaveBeenCalledWith('new@x.com');
      expect(service.updateUser).toHaveBeenCalledWith('u1', { email: 'new@x.com', name: 'AliceNew' });
      expect(res).toEqual({ success: true, message: 'Profile updated', data: { ...mockUser, email: 'new@x.com', name: 'AliceNew' } });
    });
  });
});

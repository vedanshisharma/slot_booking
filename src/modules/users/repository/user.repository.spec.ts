import { UserRepository } from './user.repository';
import { User, Role } from '@prisma/client';

const mockUser = {
  id: 'u1',
  name: 'Alice',
  email: 'a@x.com',
  password: 'hashed',
  role: 'CUSTOMER',
  createdAt: new Date(),
  updatedAt: new Date(),
} as unknown as User;

describe('UserRepository', () => {
  let repo: UserRepository;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
    };
    repo = new UserRepository(mockPrisma as any);
  });

  it('findByEmail calls prisma.user.findUnique with correct where', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    const res = await repo.findByEmail('a@x.com');
    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({ where: { email: 'a@x.com' } });
    expect(res).toBe(mockUser);
  });

  it('findById calls prisma.user.findUnique with id where', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    const res = await repo.findById('u1');
    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 'u1' } });
    expect(res).toBe(mockUser);
  });

  it('create calls prisma.user.create with provided data', async () => {
    (mockPrisma.user.create as jest.Mock).mockResolvedValue(mockUser);
    const data = { email: 'a@x.com', password: 'h', role: Role.CUSTOMER, name: 'Alice' };
    const res = await repo.create(data);
    expect(mockPrisma.user.create).toHaveBeenCalledWith({ data });
    expect(res).toBe(mockUser);
  });

  it('update calls prisma.user.update with correct where and data', async () => {
    const updated = { ...mockUser, name: 'Bob' } as User;
    (mockPrisma.user.update as jest.Mock).mockResolvedValue(updated);
    const res = await repo.update('u1', { name: 'Bob' });
    expect(mockPrisma.user.update).toHaveBeenCalledWith({ where: { id: 'u1' }, data: { name: 'Bob' } });
    expect(res).toBe(updated);
  });

  it('propagates errors from prisma', async () => {
    (mockPrisma.user.create as jest.Mock).mockRejectedValue(new Error('boom'));
    await expect(repo.create({ email: 'a@x.com', password: 'h', role: Role.CUSTOMER, name: 'Alice' })).rejects.toThrow('boom');
  });
});

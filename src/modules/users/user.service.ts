import { Injectable, NotFoundException, HttpException, HttpStatus } from '@nestjs/common';
import { UserRepository } from './repository/user.repository';
import { User, Role } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly repo: UserRepository) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.repo.findByEmail(email);
  }

  async findById(id: string): Promise<User> {
    const user = await this.repo.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async createUser(data: { email: string; password: string; role: Role; name: string }) {
    const user = await this.repo.create(data);
    // remove password before returning
    // @ts-ignore
    if (user && (user as any).password) delete (user as any).password;
    return user;
  }

  async updateUser(id: string, data: Partial<{ email: string; name: string; password: string }>) {
    try {
      const user = await this.repo.update(id, data);
      // remove password
      // @ts-ignore
      if (user && (user as any).password) delete (user as any).password;
      return user;
    } catch (err) {
      // Rethrow — caller handles formatting
      throw err;
    }
  }
}

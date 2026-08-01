import { Module } from '@nestjs/common';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { UserRepository } from './repository/user.repository';
import { UsersService } from './user.service';
import { UsersController } from './user.controller';

@Module({
  imports: [PrismaModule],
  providers: [UserRepository, UsersService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}

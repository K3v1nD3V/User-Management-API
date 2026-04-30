import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateUserDto } from './updateUser.dto';
import { Role, Status } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  async findByEmail(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return null;
    }

    return user;
  }

  create(email: string, passwordHash: string) {
    //validar email y passwordHash antes de crear el usuario

    return this.prisma.user.create({
      data: {
        email,
        passwordHash,
        role: Role.USER,
      },
    });
  }

  getAll() {
    return this.prisma.user.findMany();
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findOne(id);

    return this.prisma.user.update({
      where: { id },
      data: dto,
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });
  }

  async delete(id: string) {
    await this.findOne(id);

    return this.prisma.user.update({
      where: { id },
      data: { status: Status.DELETED },
    });
  }

  async block(id: string) {
    await this.findOne(id);

    return this.prisma.user.update({
      where: { id },
      data: { status: Status.BLOCKED },
    });
  }
}

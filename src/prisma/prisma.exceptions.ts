import { Prisma } from '@prisma/client';
import { ConflictException, NotFoundException } from '@nestjs/common';

export function handlePrismaError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        throw new ConflictException('Resource already exists');

      case 'P2025':
        throw new NotFoundException('Resource not found');
    }
  }

  throw error;
}

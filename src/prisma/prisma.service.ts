import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    console.log('DATABASE_URL:', process.env.DATABASE_URL);
    super({
      adapter: new PrismaPg({
        connectionString: process.env.DATABASE_URL!,
        ssl: false,
      }),
    });
  }

  async onModuleInit() {
    await this.$connect();
  }
}

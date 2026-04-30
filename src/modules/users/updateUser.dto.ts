import { IsEmail, IsOptional, IsEnum } from 'class-validator';
import { Role } from '@prisma/client';
import { Status } from '@prisma/client';

export class UpdateUserDto {
  @IsEmail()
  @IsOptional()
  email?: string;

  @IsOptional()
  passwordHash?: string;

  @IsEnum(Role)
  @IsOptional()
  role?: Role;

  @IsEnum(Status)
  @IsOptional()
  status?: Status;
}

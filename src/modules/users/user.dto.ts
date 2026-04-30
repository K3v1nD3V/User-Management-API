import { IsEmail, IsString, IsEnum, IsDate } from 'class-validator';
import { Role, Status } from '@prisma/client';
export class UserDto {
  @IsString()
  id: string;

  @IsEmail()
  email: string;

  @IsString()
  passwordHash: string;

  @IsEnum(Role)
  role: Role;

  @IsEnum(Status)
  status: Status;

  @IsDate()
  updatedAt: Date;
}

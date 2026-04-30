import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Status } from '@prisma/client';
import * as argon2 from 'argon2';
import { RegisterDto } from './register.dto';
import { LoginDto } from './login.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);

    if (existingUser) {
      throw new ConflictException({
        error: 'Email_ALREADY_EXISTS',
        message: 'Email already registered',
      });
    }

    const hashedPassword = await argon2.hash(registerDto.password);

    const user = await this.usersService.create(
      registerDto.email,
      hashedPassword,
    );

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...safeUser } = user;

    return safeUser;
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedException();
    }

    if (user.status !== Status.ACTIVE) {
      throw new UnauthorizedException({
        error: 'FORBIDDEN',
        message: 'User is blocked',
      });
    }

    const valid = await argon2.verify(user.passwordHash, dto.password);

    if (!valid) {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Invalid credentials',
      });
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      role: user.role,
    });

    const refreshToken = await this.generateRefreshToken(user.id);

    await this.saveRefreshToken(user.id, refreshToken);

    return {
      accessToken,
      refreshToken,
    };
  }

  async logout(refreshToken: string | undefined) {
    if (!refreshToken) {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Refresh token missing',
      });
    }

    // verificar JWT
    let payload: { sub: string };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Invalid refresh token',
      });
    }

    // traer tokens del usuario

    const tokes = await this.prisma.refreshToken.findMany({
      where: { userId: payload.sub },
    });

    // encontrar token correcto

    let tokenToDelete: { id: string; tokenHash: string } | undefined;

    for (const token of tokes) {
      const match = await argon2.verify(token.tokenHash, refreshToken);

      if (match) {
        tokenToDelete = token;
        break;
      }
    }

    if (!tokenToDelete) {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Refresh token not recognized',
      });
    }

    // eliminar token
    await this.prisma.refreshToken.delete({
      where: { id: tokenToDelete.id },
    });
    return {
      message: 'Logged out successfully',
    };
  }

  async logoutAll(userId: string) {
    await this.prisma.refreshToken.deleteMany({
      where: {
        userId,
      },
    });

    return {
      message: 'Logged out from all devices',
    };
  }

  async refresh(refreshToken: string | undefined) {
    if (!refreshToken) {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Refresh token missing',
      });
    }
    console.log('Received refresh token:', refreshToken);
    let payload: { sub: string };
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });
      console.log('Refresh token payload:', payload);
    } catch {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Invalid refresh token',
      });
    }

    // 🔜 2. Verificar que no esté revocado
    const dbUser = await this.usersService.findOne(payload.sub);

    if (!dbUser) {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'User not found',
      });
    }
    // 🔜 3. Verificar expiración
    const refreshTokens = await this.prisma.refreshToken.findMany({
      where: { userId: payload.sub },
    });

    let storedToken:
      | { id: string; tokenHash: string; expiresAt: Date }
      | undefined;

    for (const token of refreshTokens) {
      const match = await argon2.verify(token.tokenHash, refreshToken);

      if (match) {
        storedToken = token;
        break;
      }
    }

    if (!storedToken) {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Refresh token not recognized',
      });
    }
    // 🔜 4. Comparar hash
    if (storedToken.expiresAt < new Date()) {
      await this.prisma.refreshToken.delete({
        where: { id: storedToken.id },
      });
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Refresh token expired',
      });
    }

    // 🔥 5️⃣ ROTATION (MUY IMPORTANTE)
    await this.prisma.refreshToken.delete({
      where: { id: storedToken.id },
    });
    // 6. Generar nuevo access token
    // 6️⃣ generar nuevos tokens
    const accessToken = await this.jwtService.signAsync({
      sub: dbUser.id,
      role: dbUser.role,
    });

    const newRefreshToken = await this.generateRefreshToken(dbUser.id);

    await this.saveRefreshToken(dbUser.id, newRefreshToken);

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  private async generateRefreshToken(userId: string) {
    const token = await this.jwtService.signAsync(
      { sub: userId },
      {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
      },
    );

    return token;
  }

  async saveRefreshToken(userId: string, refreshToken: string) {
    const hash = await argon2.hash(refreshToken);

    await this.prisma.refreshToken.create({
      data: {
        tokenHash: hash,
        userId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
  }

  async prismaTest() {
    return this.prisma.user.findMany();
  }
}

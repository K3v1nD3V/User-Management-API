import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class RefreshTokenGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    console.log('Incoming request to RefreshTokenGuard:', {
      method: request.method,
      url: request.url,
      headers: request.headers,
    });
    const token = this.extractToken(request);
    console.log('Extracted refresh token:', token);

    if (!token) {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Refresh token missing',
      });
    }

    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string }>(
        token,
        {
          secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        },
      );

      request['refreshToken'] = token;
      request['user'] = { id: payload.sub };

      return true;
    } catch (error) {
      console.log('Error verifying refresh token:', error);
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Invalid refresh token',
      });
    }
  }

  private extractToken(request: Request): string | null {
    const authHeader = request.headers.authorization;
    if (!authHeader) return null;

    const [type, token] = authHeader.split(' ');
    return type === 'Bearer' ? token : null;
  }
}

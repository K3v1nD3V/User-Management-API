import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AuthService } from './auth.service';
import { RegisterDto } from './register.dto';
import { LoginDto } from './login.dto';
import { Public } from '../../common/decorators/public.decorator';
import { RefreshTokenGuard } from '../../common/guards/refresh-token.guard';
import * as interfaces from '../../common/interfaces';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('login')
  login(@Body() loginDto: LoginDto) {
    console.log(JSON.stringify(loginDto));
    return this.authService.login(loginDto);
  }

  @Public()
  @UseGuards(RefreshTokenGuard)
  @Post('refresh')
  refresh(@Req() req: interfaces.AuthenticatedRequest) {
    console.log('Refresh token request received');
    console.log('Authenticated user:', req.user);
    return this.authService.refresh(req.refreshToken);
  }

  @Post('logout')
  logout(@Body('refreshToken') token: string) {
    return this.authService.logout(token);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout-all')
  logoutAll(@Req() req: interfaces.AuthenticatedRequest) {
    return this.authService.logoutAll(req.user.id);
  }

  // Endpoint de prueba para verificar la conexión con Prisma
  @Public()
  @Get('prisma-test')
  prismaTest() {
    return this.authService.prismaTest();
  }
}

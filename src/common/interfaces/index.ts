export interface JwtPayload {
  sub: string;
  role: string;
}

export interface AuthUser {
  id: string;
  role: string;
  status: 'ACTIVATE' | 'BLOCKED' | 'DELETED';
}

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
  refreshToken?: string;
}

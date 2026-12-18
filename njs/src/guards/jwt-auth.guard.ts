import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import * as jwt from 'jsonwebtoken';

/** What the session token carries (signed by AuthService). */
export interface SessionUser {
  id: string;
  email: string;
}

export function jwtSecret(): string {
  const secret = process.env.JWT;
  if (!secret) throw new Error('JWT secret is not set (env JWT)');
  return secret;
}

/** Audience of the short-lived tokens that only open a Socket.IO connection. */
export const SOCKET_AUDIENCE = 'socket';

/**
 * Verifies a session token (the one in the blog-app cookie). Tokens with an audience (socket tokens)
 * are refused, so a token handed to browser JS can't be replayed against the HTTP API. Throws if invalid.
 */
export function verifySessionToken(token: string): SessionUser {
  const payload = jwt.verify(token, jwtSecret()) as jwt.JwtPayload &
    SessionUser;
  if (payload.aud !== undefined) throw new Error('Not a session token');
  return { id: payload.id, email: payload.email };
}

/** Socket token -> user; throws if invalid / expired / not a socket token. */
export function verifySocketToken(token: string): SessionUser {
  const payload = jwt.verify(token, jwtSecret(), {
    audience: SOCKET_AUDIENCE,
  }) as jwt.JwtPayload & SessionUser;
  return { id: payload.id, email: payload.email };
}

/** `Authorization: Bearer <token>` -> user, or null when missing / invalid. */
export function sessionFromHeader(header: string | undefined) {
  const [type, token] = header?.split(' ') ?? [];
  if (type !== 'Bearer' || !token) return null;
  try {
    return verifySessionToken(token);
  } catch {
    return null;
  }
}

// Requires `Authorization: Bearer <token>`; puts the payload on req.sessionUser.
@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context
      .switchToHttp()
      .getRequest<Request & { sessionUser?: SessionUser }>();
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token)
      throw new UnauthorizedException('Token required');
    try {
      req.sessionUser = verifySessionToken(token);
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}

/** `@CurrentUser() user: SessionUser` in a route guarded by JwtAuthGuard. */
export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): SessionUser =>
    ctx.switchToHttp().getRequest<{ sessionUser: SessionUser }>().sessionUser,
);

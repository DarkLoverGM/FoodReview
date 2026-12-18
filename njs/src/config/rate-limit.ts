import { timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import {
  Throttle,
  ThrottlerGuard,
  type ThrottlerOptions,
} from '@nestjs/throttler';
import type { Request } from 'express';
import { sessionFromHeader } from '../guards/jwt-auth.guard';

// Rate limiting (@nestjs/throttler), applied to every route by AppThrottlerGuard (app.module.ts).
//
// Who is counted:
//   - a valid `Authorization: Bearer` session -> per user (`user:<id>`), wherever they connect from
//   - otherwise per client IP
// The blog-app calls the API from its own server (Server Actions / Route Handlers), so every visitor
// would share the Next server's IP. The blog-app therefore sends the visitor's IP in `x-client-ip`
// together with the shared secret INTERNAL_API_KEY (`x-internal-key`); the header is only trusted
// with the right key, so nobody can pick their own IP by calling the API directly.
// Requests from the Next server itself (key, but no client IP: content prerendering) are not limited.

/** Default limits, per tracker. `ttl` in ms. */
export const THROTTLERS: ThrottlerOptions[] = [
  { name: 'short', ttl: 1_000, limit: 10 }, // bursts
  { name: 'long', ttl: 60_000, limit: 300 },
];

/** Sign in / sign up / Google: slows down password guessing and account spam. */
export const AuthLimit = () =>
  Throttle({ short: { limit: 3 }, long: { limit: 10 } });

/** Password reset mails (once a mail service exists): 5 per 15 minutes. */
export const ResetLimit = () =>
  Throttle({ short: { limit: 2 }, long: { limit: 5, ttl: 15 * 60_000 } });

/** Content writes (comments, reviews). */
export const WriteLimit = () =>
  Throttle({ short: { limit: 2 }, long: { limit: 20 } });

/** Admin edits (spots): already behind the admin role, but cleaning up many duplicates is bursty. */
export const AdminLimit = () =>
  Throttle({ short: { limit: 5 }, long: { limit: 120 } });

/** Photo uploads (disk + bandwidth): a single review post can upload up to 6 photos at once. */
export const UploadLimit = () =>
  Throttle({ short: { limit: 12 }, long: { limit: 40 } });

const INTERNAL_KEY = process.env.INTERNAL_API_KEY ?? '';

function fromBlogApp(req: Request) {
  const sent = req.headers['x-internal-key'];
  if (!INTERNAL_KEY || typeof sent !== 'string') return false;
  const a = Buffer.from(sent);
  const b = Buffer.from(INTERNAL_KEY);
  return a.length === b.length && timingSafeEqual(a, b);
}

function forwardedIp(req: Request) {
  const ip = req.headers['x-client-ip'];
  return typeof ip === 'string' && ip.length <= 64 ? ip.trim() : '';
}

@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
  protected async shouldSkip(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return true; // sockets have their own limit (realtime.gateway.ts)
    const req = context.switchToHttp().getRequest<Request>();
    // Server-to-server call from the blog-app that isn't on behalf of a visitor
    return fromBlogApp(req) && !forwardedIp(req);
  }

  protected async getTracker(req: Request): Promise<string> {
    const user = sessionFromHeader(req.headers.authorization);
    if (user) return `user:${user.id}`;
    const ip = fromBlogApp(req) && forwardedIp(req);
    return `ip:${ip || req.ip || 'unknown'}`;
  }
}

import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  type OnGatewayConnection,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { verifySocketToken } from '../guards/jwt-auth.guard';

/** Browser origins allowed to connect (WEB_ORIGIN, comma-separated). */
export const WEB_ORIGINS = (process.env.WEB_ORIGIN ?? 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

/** A browser watches one review page at a time; a few extra for quick tab switches. */
const MAX_REVIEW_ROOMS = 3;
/** Client -> server events per socket per window (joins/leaves are cheap, but not free). */
const EVENT_LIMIT = 20;
const EVENT_WINDOW_MS = 10_000;

const userRoom = (userId: string) => `user:${userId}`;
const reviewRoom = (slug: string) => `review:${slug}`;

interface SocketData {
  userId?: string;
  events: { count: number; resetAt: number };
}

/** Events the server sends (the blog-app listens to these; see blog-app/app/components/providers/RealtimeProvider.tsx). */
export interface ServerEvents {
  /** New comment / reply on a review page the client is watching */
  'comment:new': { slug: string; parentId: string | null; comment: unknown };
  /** Updated helpful vote count on a comment */
  'comment:helpful': { slug: string; commentId: string; helpful: number };
  /** Updated like count on a review */
  'review:like': { slug: string; likes: number };
  /** Updated comment count on a review */
  'review:comments': { slug: string; comments: number };
  /** Recalculated average rating on a review after a rated review is posted */
  'review:rating': { slug: string; rating: number; ratedCount: number };
  /** New notification for the signed-in user */
  'notification:new': unknown;
  /** The user's likes / saves / follows changed (in another tab or device): reload the session */
  'session:changed': { kind: string };
}

// Socket.IO server (same port as the HTTP API, path /socket.io).
//  - Guests may connect: they only receive live comments of the review page they watch.
//  - Signed-in browsers pass a short-lived socket token (GET /auth/socket-token through the
//    blog-app) in `auth.token`; they also join their private room `user:<id>` for notifications.
@WebSocketGateway({ cors: { origin: WEB_ORIGINS, credentials: true } })
export class RealtimeGateway implements OnGatewayConnection {
  private readonly logger = new Logger(RealtimeGateway.name);

  @WebSocketServer() private readonly server: Server;

  handleConnection(socket: Socket) {
    const data: SocketData = { events: { count: 0, resetAt: 0 } };
    socket.data = data;
    const token: unknown = socket.handshake.auth?.token;
    if (typeof token !== 'string' || !token) return; // guest
    try {
      const user = verifySocketToken(token);
      data.userId = user.id;
      void socket.join(userRoom(user.id));
    } catch {
      // Expired / forged: tell the client so it can fetch a new token, then drop the connection
      socket.emit('auth:error');
      socket.disconnect(true);
    }
  }

  @SubscribeMessage('review:join')
  joinReview(@ConnectedSocket() socket: Socket, @MessageBody() slug: unknown) {
    if (!this.allow(socket) || !validSlug(slug)) return { ok: false };
    const rooms = [...socket.rooms].filter((r) => r.startsWith('review:'));
    // Oldest first (Set keeps insertion order): leave the extras
    for (const r of rooms.slice(
      0,
      Math.max(0, rooms.length - MAX_REVIEW_ROOMS + 1),
    ))
      void socket.leave(r);
    void socket.join(reviewRoom(slug));
    return { ok: true };
  }

  @SubscribeMessage('review:leave')
  leaveReview(@ConnectedSocket() socket: Socket, @MessageBody() slug: unknown) {
    if (!this.allow(socket) || !validSlug(slug)) return { ok: false };
    void socket.leave(reviewRoom(slug));
    return { ok: true };
  }

  emitToReview<E extends keyof ServerEvents>(
    slug: string,
    event: E,
    payload: ServerEvents[E],
  ) {
    this.server?.to(reviewRoom(slug)).emit(event, payload);
  }

  emitToUser<E extends keyof ServerEvents>(
    userId: string,
    event: E,
    payload: ServerEvents[E],
  ) {
    this.server?.to(userRoom(userId)).emit(event, payload);
  }

  emitAll<E extends keyof ServerEvents>(event: E, payload: ServerEvents[E]) {
    this.server?.emit(event, payload);
  }

  /** Fixed-window limit per socket; a client that keeps flooding is disconnected. */
  private allow(socket: Socket) {
    const ev = (socket.data as SocketData).events;
    const now = Date.now();
    if (now >= ev.resetAt) {
      ev.count = 0;
      ev.resetAt = now + EVENT_WINDOW_MS;
    }
    ev.count++;
    if (ev.count > EVENT_LIMIT * 3) {
      this.logger.warn(`Disconnecting socket ${socket.id}: too many events`);
      socket.disconnect(true);
    }
    return ev.count <= EVENT_LIMIT;
  }
}

function validSlug(slug: unknown): slug is string {
  return typeof slug === 'string' && slug.length > 0 && slug.length <= 255;
}

import { readFileSync } from 'node:fs';
import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  cert,
  getApps,
  initializeApp,
  type App,
  type ServiceAccount,
} from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { getMessaging } from 'firebase-admin/messaging';

/** Payload of a web push; every value must be a string (FCM data message). */
export interface PushPayload {
  title: string;
  body: string;
  /** Absolute URL opened when the notification is clicked */
  link: string;
  /** Same tag = the newer notification replaces the older one */
  tag?: string;
}

/** FCM errors meaning the token will never work again: delete it. */
const DEAD_TOKEN_CODES = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
  'messaging/invalid-argument',
]);

/**
 * Service account, from (first match):
 *   FIREBASE_SERVICE_ACCOUNT_FILE  path to the JSON key downloaded from the Firebase console
 *   FIREBASE_SERVICE_ACCOUNT       the same JSON inline (handy for Docker secrets / CI)
 *   FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY
 */
function serviceAccount(): ServiceAccount | null {
  const env = process.env;
  try {
    if (env.FIREBASE_SERVICE_ACCOUNT_FILE)
      return JSON.parse(
        readFileSync(env.FIREBASE_SERVICE_ACCOUNT_FILE, 'utf8'),
      ) as ServiceAccount;
    if (env.FIREBASE_SERVICE_ACCOUNT)
      return JSON.parse(env.FIREBASE_SERVICE_ACCOUNT) as ServiceAccount;
  } catch (err) {
    throw new Error('Invalid Firebase service account JSON', { cause: err });
  }
  if (
    env.FIREBASE_PROJECT_ID &&
    env.FIREBASE_CLIENT_EMAIL &&
    env.FIREBASE_PRIVATE_KEY
  ) {
    return {
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      // .env files keep the key on one line with literal "\n"
      privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    };
  }
  return null;
}

// Firebase Admin SDK: verifies Google sign-in ID tokens (OAuth2 through Firebase Auth) and sends
// FCM web pushes. Without credentials the API still runs: Google sign-in answers 503, pushes are skipped.
@Injectable()
export class FirebaseService {
  private readonly logger = new Logger(FirebaseService.name);
  private readonly app: App | null;

  constructor() {
    const account = serviceAccount();
    if (!account) {
      this.app = null;
      this.logger.warn(
        'Firebase is not configured (FIREBASE_* env): Google sign-in and push notifications are off',
      );
      return;
    }
    this.app = getApps()[0] ?? initializeApp({ credential: cert(account) });
    this.logger.log(`Firebase ready (project ${account.projectId})`);
  }

  get enabled() {
    return this.app !== null;
  }

  /** Checks a Firebase Auth ID token (signature, expiry, audience = our project). */
  async verifyIdToken(idToken: string): Promise<DecodedIdToken> {
    if (!this.app)
      throw new ServiceUnavailableException('Google sign-in is not configured');
    try {
      return await getAuth(this.app).verifyIdToken(idToken);
    } catch {
      throw new UnauthorizedException('Invalid Google sign-in token');
    }
  }

  /**
   * Sends one data-only web push to each token (the service worker builds the notification, see
   * blog-app/public/firebase-messaging-sw.js). Returns the tokens FCM reports as dead.
   */
  async send(tokens: string[], payload: PushPayload): Promise<string[]> {
    if (!this.app || tokens.length === 0) return [];
    const data: Record<string, string> = {
      title: payload.title,
      body: payload.body,
      link: payload.link,
      tag: payload.tag ?? '',
    };
    try {
      const res = await getMessaging(this.app).sendEachForMulticast({
        tokens,
        data,
        webpush: { headers: { Urgency: 'high', TTL: String(24 * 3600) } },
      });
      return res.responses.flatMap((r, i) =>
        !r.success && r.error && DEAD_TOKEN_CODES.has(r.error.code)
          ? [tokens[i]]
          : [],
      );
    } catch (err) {
      // A push failing must never fail the request that triggered it
      this.logger.error(`FCM send failed: ${String(err)}`);
      return [];
    }
  }
}

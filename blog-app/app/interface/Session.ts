/** Signed-in account, as returned by GET /auth/me. */
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  /** Can open /admin/spots */
  isAdmin: boolean;
}

/** Everything the user toggled (review slugs, author ids, comment ids). */
export interface SessionState {
  liked: string[];
  saved: string[];
  visited: string[];
  following: string[];
  helpful: string[];
}

export type ReactionKind = "like" | "save" | "visit" | "follow" | "helpful";

/** GET /api/session: `user` is null for guests. */
export type SessionResponse = { user: SessionUser; state: SessionState } | { user: null; state?: undefined };

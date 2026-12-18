import type { Author } from "./Review";

/** One notification of the signed-in user (GET /api/notifications and the `notification:new` socket event). */
export interface AppNotification {
  id: number;
  type: "reply" | "comment" | "follow";
  actor: Pick<Author, "id" | "name" | "avatar">;
  reviewSlug: string | null;
  commentId: string | null;
  excerpt: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationList {
  items: AppNotification[];
  unread: number;
}

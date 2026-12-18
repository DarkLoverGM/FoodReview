"use server";
import { updateTag } from "next/cache";
import { ApiError, apiSend, CONTENT_TAG } from "@/app/lib/api";
import { getSessionToken } from "@/app/lib/session";
import type { ReactionKind } from "@/app/interface/Session";

// Server Actions for everything a signed-in user writes. Each one attaches the session token;
// content writes (comments, reviews) also expire the cached content so the next render shows them.
// Errors come back as values (not thrown) so the client can show a message or send the user to /login.

export type ActionResult<T = object> =
  | ({ ok: true } & T)
  | { ok: false; error: "auth" | "invalid" | "rate" | "unknown"; message?: string };

function failure(err: unknown): ActionResult<never> {
  if (err instanceof ApiError) {
    if (err.status === 401) return { ok: false, error: "auth" };
    if (err.status === 429) return { ok: false, error: "rate" };
    if (err.status === 400 || err.status === 404) return { ok: false, error: "invalid", message: err.message };
  }
  console.error(err);
  return { ok: false, error: "unknown" };
}

async function requireToken() {
  const token = await getSessionToken();
  if (!token) throw new ApiError(401, "Not signed in");
  return token;
}

/**
 * Like / save / "ate here" (review slug), follow (author id), helpful (comment id): sets it on or off.
 * Idempotent, so retries and fast double clicks end in the state of the last click.
 */
export async function setReaction(
  kind: ReactionKind,
  target: string,
  active: boolean,
): Promise<ActionResult<{ active: boolean; count?: number }>> {
  try {
    const res = await apiSend<{ active: boolean; count?: number }>("/auth/me/reactions", {
      body: { kind, target, active },
      token: await requireToken(),
    });
    if (kind === "helpful" || kind === "like") updateTag(CONTENT_TAG);
    return { ok: true, active: res.active, ...(res.count !== undefined && { count: res.count }) };
  } catch (err) {
    return failure(err);
  }
}

/** Uploads the photo (if any) and returns its /uploads/... URL. */
async function uploadPhoto(file: FormDataEntryValue | null, token: string) {
  if (!(file instanceof File) || file.size === 0) return undefined;
  const body = new FormData();
  body.append("file", file, file.name);
  return (await apiSend<{ url: string }>("/uploads", { body, token })).url;
}

/**
 * New comment or reply on a review. FormData fields: slug, content, rating? (1–5), parentId?, photo? (File).
 * (FormData rather than an object so the photo can travel with it.)
 */
export async function postComment(form: FormData): Promise<ActionResult<{ id: string; createdAt: string; commentCount?: number; rating?: number; photo?: string }>> {
  try {
    const token = await requireToken();
    const slug = String(form.get("slug") ?? "");
    const rating = Number(form.get("rating") ?? 0);
    const parentId = form.get("parentId");
    const photo = await uploadPhoto(form.get("photo"), token);
    const res = await apiSend<{ id: string; createdAt: string; commentCount?: number; rating?: number }>(`/content/reviews/${encodeURIComponent(slug)}/comments`, {
      token,
      body: {
        content: String(form.get("content") ?? ""),
        ...(rating > 0 && { rating }),
        ...(typeof parentId === "string" && parentId && { parentId }),
        ...(photo && { photo }),
      },
    });
    updateTag(CONTENT_TAG);
    return { ok: true, ...res, photo };
  } catch (err) {
    return failure(err);
  }
}

/** "Write a review": FormData fields dish, spot, spotSlug? (picked suggestion), rating, notes, tags (repeated), slots (repeated), photo? (File), gallery? (Files). Returns the new slug. */
export async function postReview(form: FormData): Promise<ActionResult<{ slug: string }>> {
  try {
    const token = await requireToken();
    const image = await uploadPhoto(form.get("photo"), token);
    const galleryFiles = form.getAll("gallery").slice(0, 5);
    const gallery = (await Promise.all(galleryFiles.map((f) => uploadPhoto(f, token)))).filter(
      (u): u is string => Boolean(u),
    );
    const slots = form.getAll("slots").map(String).filter(Boolean);
    const res = await apiSend<{ slug: string }>("/content/reviews", {
      token,
      body: {
        dish: String(form.get("dish") ?? ""),
        spot: String(form.get("spot") ?? ""),
        ...(form.get("spotSlug") && { spotSlug: String(form.get("spotSlug")) }),
        rating: Number(form.get("rating") ?? 0),
        notes: String(form.get("notes") ?? ""),
        tags: form.getAll("tags").map(String),
        ...(slots.length > 0 && { slots }),
        ...(image && { image }),
        ...(gallery.length > 0 && { gallery }),
      },
    });
    updateTag(CONTENT_TAG);
    return { ok: true, slug: res.slug };
  } catch (err) {
    return failure(err);
  }
}

/** Marks notifications read (all of them without ids); returns the remaining unread count. */
export async function markNotificationsRead(ids?: number[]): Promise<ActionResult<{ unread: number }>> {
  try {
    const res = await apiSend<{ unread: number }>("/auth/me/notifications/read", {
      body: ids ? { ids } : {},
      token: await requireToken(),
    });
    return { ok: true, unread: res.unread };
  } catch (err) {
    return failure(err);
  }
}

/** Saves this browser's FCM token so the API can push notifications to it. */
export async function registerPushToken(token: string, lang: string): Promise<ActionResult> {
  try {
    await apiSend("/auth/me/push-tokens", { body: { token, lang }, token: await requireToken() });
    return { ok: true };
  } catch (err) {
    return failure(err);
  }
}

/** Stops pushes to this browser (called before logging out). */
export async function unregisterPushToken(token: string): Promise<ActionResult> {
  try {
    await apiSend("/auth/me/push-tokens", { method: "DELETE", body: { token }, token: await requireToken() });
    return { ok: true };
  } catch (err) {
    return failure(err);
  }
}

export async function subscribeNewsletter(email: string, lang: string): Promise<ActionResult> {
  try {
    await apiSend("/newsletter", { body: { email, lang } });
    return { ok: true };
  } catch (err) {
    return failure(err);
  }
}

import { cacheLife, cacheTag } from "next/cache";
import { headers } from "next/headers";
import type { Locale } from "@/app/i18n/config";
import type { ContentBundle, ReviewComment } from "@/app/interface/Review";

// Server-side client for the njs API (Nest, see ../../../njs). Only Server Components, Server
// Actions and Route Handlers call these; Client Components get content through useI18n().content
// and send writes through the Server Actions in app/actions (which add the session token).
//
// API_URL is set in .env.local, e.g. API_URL=http://localhost:3001/api/v1
// The API must be running for `next dev` and for `next build` (pages are prerendered from it).
export const API_URL = (process.env.API_URL ?? "http://localhost:3001/api/v1").replace(/\/$/, "");

/** Cache tag of everything fetched from /content; `revalidateTag(CONTENT_TAG)` refreshes it. */
export const CONTENT_TAG = "content";

// Shared secret with the API (INTERNAL_API_KEY in both .env files). The API's rate limiter only trusts
// `x-client-ip` when it comes with this key; without a client IP the call counts as the Next server's own
// (content prerendering), which isn't rate limited. See njs/src/config/rate-limit.ts.
const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY ?? "";

/** IP of the visitor behind the current request (last hop of x-forwarded-for, added by Next or a proxy). */
async function visitorIp() {
  try {
    const h = await headers();
    const hops = (h.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    return hops.at(-1) ?? h.get("x-real-ip") ?? "";
  } catch {
    return ""; // not inside a request (build, cache)
  }
}

async function apiGet<T>(path: string): Promise<T> {
  const url = `${API_URL}${path}`;
  let res: Response;
  try {
    const head: Record<string, string> = { Accept: "application/json" };
    if (INTERNAL_API_KEY) head["x-internal-key"] = INTERNAL_API_KEY;
    res = await fetch(url, { headers: head });
  } catch (err) {
    throw new Error(`Cannot reach the API at ${url}. Is njs running (npm run start:dev in njs/)?`, { cause: err });
  }
  if (!res.ok) throw new Error(`API ${res.status} ${res.statusText} for GET ${url}`);
  return res.json() as Promise<T>;
}

/** Error from a non-2xx API response; `status` lets callers map 401 / 409 / 429 / ... to UI messages. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Uncached request (writes, per-user reads). `body` is sent as JSON, or as-is when it's FormData. */
export async function apiSend<T>(
  path: string,
  { method = "POST", body, token }: { method?: string; body?: unknown; token?: string } = {},
): Promise<T> {
  const url = `${API_URL}${path}`;
  const head: Record<string, string> = { Accept: "application/json" };
  if (token) head.Authorization = `Bearer ${token}`;
  if (INTERNAL_API_KEY) {
    head["x-internal-key"] = INTERNAL_API_KEY;
    const ip = await visitorIp();
    if (ip) head["x-client-ip"] = ip;
  }
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) head["Content-Type"] = "application/json";
  const res = await fetch(url, {
    method,
    headers: head,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { message?: string | string[] } | null;
    const message = Array.isArray(err?.message) ? err.message.join(", ") : (err?.message ?? res.statusText);
    throw new ApiError(res.status, message);
  }
  return res.json() as Promise<T>;
}

/** All review content for one locale (reviews, categories, foodies, debates, ...). */
export async function fetchContent(lang: Locale): Promise<ContentBundle> {
  "use cache";
  cacheLife("minutes"); // refreshed in the background every minute; own writes use updateTag()
  cacheTag(CONTENT_TAG);
  return apiGet<ContentBundle>(`/content?lang=${lang}`);
}

/** Every review slug (identical across locales); used by generateStaticParams. */
export async function fetchReviewSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes"); // refreshed in the background every minute; own writes use updateTag()
  cacheTag(CONTENT_TAG);
  return apiGet<string[]>("/content/reviews/slugs");
}

/** Full localized discussion (every top-level comment + replies) for one review page. */
export async function fetchReviewComments(lang: Locale, slug: string): Promise<ReviewComment[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);
  return apiGet<ReviewComment[]>(`/content/reviews/${encodeURIComponent(slug)}/comments?lang=${lang}`);
}

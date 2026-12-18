import { infiniteQueryOptions, queryOptions, type InfiniteData } from "@tanstack/react-query";
import type { Locale } from "@/app/i18n/config";
import type { NotificationList } from "@/app/interface/Notification";
import type { Area, Category, MealSlot, PriceLevel, Review, ReviewComment } from "@/app/interface/Review";
import type { SessionResponse } from "@/app/interface/Session";

// TanStack Query contract shared by every Client Component: keys + how to fetch them.
// The fetches go to this app's Route Handlers (app/api/...), which add the session token server-side.

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { cache: "no-store", signal });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json() as Promise<T>;
}

export const sessionQuery = queryOptions({
  queryKey: ["session"],
  queryFn: () => getJson<SessionResponse>("/api/session"),
  staleTime: 60_000,
});

export const notificationsQuery = queryOptions({
  queryKey: ["notifications"],
  queryFn: () => getJson<NotificationList>("/api/notifications"),
  // New ones arrive over Socket.IO (app/components/providers/RealtimeProvider.tsx)
  staleTime: 5 * 60_000,
});

/**
 * A review's discussion. Starts from the prerendered comments (initialData) and is then kept up to date by
 * socket events; "static" = never refetched on its own (no time read during prerendering), only explicitly
 * after the live connection (re)joins the review room.
 */
export const commentsQuery = (lang: Locale, slug: string) =>
  queryOptions({
    queryKey: ["comments", lang, slug],
    queryFn: () => getJson<ReviewComment[]>(`/api/reviews/${encodeURIComponent(slug)}/comments?lang=${lang}`),
    staleTime: "static",
  });

/** Adds a comment (top of the list) or a reply (under its parent) unless it is already there. */
export function mergeComment(list: ReviewComment[] | undefined, comment: ReviewComment, parentId: string | null) {
  if (!list) return list;
  const has = list.some((c) => c.id === comment.id || c.replies?.some((r) => r.id === comment.id));
  if (has) return list;
  if (!parentId) return [comment, ...list];
  return list.map((c) => (c.id === parentId ? { ...c, replies: [...(c.replies ?? []), comment] } : c));
}

/** Updates a comment's helpful count (by exact value or delta) inside a comments list. */
export function updateCommentHelpful(
  list: ReviewComment[] | undefined,
  commentId: string,
  next: number | ((current: number) => number),
) {
  if (!list) return list;
  const apply = (c: ReviewComment): ReviewComment => {
    const helpful = c.id === commentId ? Math.max(0, typeof next === "function" ? next(c.helpful) : next) : c.helpful;
    const replies = c.replies?.map(apply);
    return helpful === c.helpful && replies === c.replies ? c : { ...c, helpful, ...(replies && { replies }) };
  };
  return list.map(apply);
}

// ---- Review feed (paged + filtered by the API: GET /content/feed) ----

export type SortKey = "trending" | "recent" | "rating" | "closest";

/** Minimum number of community reviews (`comments`) required to qualify for top-rated ranking. Matches API. */
export const MIN_RATING_REVIEWS = 50;
const BAYESIAN_PRIOR_RATING = 4.4;

const weightedRating = (r: Review) =>
  (r.comments * r.rating + MIN_RATING_REVIEWS * BAYESIAN_PRIOR_RATING) / (r.comments + MIN_RATING_REVIEWS);

/** Qualified tier (`comments >= MIN_RATING_REVIEWS`) first, then Bayesian weighted rating. Matches API. */
export const compareByRating = (a: Review, b: Review) => {
  const qa = a.comments >= MIN_RATING_REVIEWS ? 1 : 0;
  const qb = b.comments >= MIN_RATING_REVIEWS ? 1 : 0;
  if (qa !== qb) return qb - qa;
  return (
    weightedRating(b) - weightedRating(a) ||
    b.rating - a.rating ||
    b.comments - a.comments ||
    b.likes - a.likes
  );
};

/** Same orders as the API (njs ContentService FEED_SORTERS); used here only for the prerendered first page. */
export const sorters: Record<SortKey, (a: Review, b: Review) => number> = {
  trending: (a, b) => b.likes + b.comments - (a.likes + a.comments),
  recent: (a, b) => a.recency - b.recency,
  rating: compareByRating,
  closest: (a, b) => a.distanceKm - b.distanceKm,
};

/** Filters of the feed; undefined = not filtered. Part of the query key, so keep it plain data. */
export interface FeedParams {
  sort: SortKey;
  spot?: string;
  area?: Area;
  slot?: MealSlot;
  category?: Category;
  minRating?: boolean;
  price?: PriceLevel;
  maxDistance?: number;
  q?: string;
  exclude?: string;
}

export interface FeedPage {
  items: Review[];
  nextCursor: number | null;
  total: number;
}

/** Updates one review's like / comment count / rating across every loaded feed page in the TanStack Query cache. */
export function updateFeedReview(
  data: InfiniteData<FeedPage> | undefined,
  slug: string,
  patch: {
    likes?: number | ((current: number) => number);
    comments?: number | ((current: number) => number);
    rating?: number;
  },
): InfiniteData<FeedPage> | undefined {
  if (!data) return data;
  let changed = false;
  const pages = data.pages.map((page) => {
    let pageChanged = false;
    const items = page.items.map((r) => {
      if (r.slug !== slug) return r;
      const likes =
        patch.likes === undefined ? r.likes : Math.max(0, typeof patch.likes === "function" ? patch.likes(r.likes) : patch.likes);
      const comments =
        patch.comments === undefined
          ? r.comments
          : Math.max(0, typeof patch.comments === "function" ? patch.comments(r.comments) : patch.comments);
      const rating = patch.rating === undefined ? r.rating : patch.rating;
      if (likes === r.likes && comments === r.comments && rating === r.rating) return r;
      pageChanged = true;
      changed = true;
      return {
        ...r,
        likes,
        comments,
        rating,
        ...(r.detail && patch.comments !== undefined && { detail: { ...r.detail, totalLogs: comments } }),
      };
    });
    return pageChanged ? { ...page, items } : page;
  });
  return changed ? { ...data, pages } : data;
}

export const FEED_PAGE_SIZE = 6;

/** Drops unset filters so equal filters always give the same key. */
export function cleanFeedParams(p: FeedParams): FeedParams {
  return Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined && v !== "" && v !== false)) as unknown as FeedParams;
}

export const feedQuery = (lang: Locale, params: FeedParams) =>
  infiniteQueryOptions({
    queryKey: ["feed", lang, params],
    queryFn: ({ pageParam, signal }) => {
      const qs = new URLSearchParams({ lang, cursor: String(pageParam), limit: String(FEED_PAGE_SIZE) });
      for (const [k, v] of Object.entries(params)) qs.set(k, String(v));
      return getJson<FeedPage>(`/api/feed?${qs}`, signal);
    },
    initialPageParam: 0,
    getNextPageParam: (last: FeedPage) => last.nextCursor ?? undefined,
    staleTime: 60_000,
  });

/**
 * First page computed from the reviews the server already rendered with, for the filters a page starts
 * with (only spot / distance / sort can be set then), so the prerendered HTML has cards in it.
 */
export function firstFeedPage(reviews: Review[], p: FeedParams): FeedPage {
  const list = reviews
    .filter((r) => r.slug !== p.exclude)
    .filter((r) => !p.spot || r.spot.toLowerCase() === p.spot.toLowerCase())
    .filter((r) => p.maxDistance === undefined || r.distanceKm <= p.maxDistance)
    .sort(sorters[p.sort]);
  const items = list.slice(0, FEED_PAGE_SIZE);
  return { items, nextCursor: items.length < list.length ? items.length : null, total: list.length };
}

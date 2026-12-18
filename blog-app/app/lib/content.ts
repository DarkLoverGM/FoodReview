import type { ContentBundle } from "@/app/interface/Review";

// Helpers over the content returned by the API. Shared by Server and Client Components
// (no server-only imports here): the server fetches the bundle (app/lib/api.ts), the root layout
// hands the same plain data to <I18nProvider>, and both sides wrap it with withHelpers().

/** API data plus derived views and lookups (functions can't cross the server/client boundary, so they're added here). */
export function withHelpers(data: ContentBundle) {
  const featuredReview = data.reviews[0];
  const bySlug = new Map(data.reviews.map((r) => [r.slug, r]));
  const spotBySlug = new Map(data.spots.map((s) => [s.slug, s]));
  return {
    ...data,
    featuredReview,
    feedReviews: data.reviews.filter((r) => r.slug !== featuredReview?.slug),
    getReview: (slug: string) => bySlug.get(slug),
    getSpot: (slug: string | undefined) => (slug ? spotBySlug.get(slug) : undefined),
    /** Reviews of one spot, best rated first */
    spotReviews: (slug: string) => data.reviews.filter((r) => r.spotSlug === slug).sort((a, b) => b.rating - a.rating),
  };
}

export type Content = ReturnType<typeof withHelpers>;

export const priceLabel = (p: number) => "$".repeat(p);

const AGO_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

/** "5 minutes ago" / "5 phút trước"; under a minute -> `justNow`. In components use <TimeAgo> (reads the clock safely). */
export function timeAgo(iso: string, lang: string, justNow: string, now: number) {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "";
  const seconds = (now - ts) / 1000;
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  for (const [unit, size] of AGO_UNITS) if (seconds >= size) return rtf.format(-Math.floor(seconds / size), unit);
  return justNow;
}

// Shapes of the review content served by the njs API (/api/v1/content/...).
// Mirrors njs/src/interface/review.interface.ts — keep both in sync when changing the API.

export interface Author {
  id: string;
  name: string;
  avatar: string;
  /** CSS object-position for cropping the avatar, e.g. "30% 30%" */
  avatarPosition?: string;
  verified?: boolean;
  title?: string;
}

export type Category = "pizza" | "noodles" | "wine" | "bakery" | "street" | "vegetarian";

export type PriceLevel = 1 | 2 | 3 | 4;

/** Official 34 provinces & centrally-governed cities of Vietnam (Resolution 202/2025/QH15, effective 2025-07-01). */
export const AREAS = [
  // 6 centrally-governed cities
  "hochiminh",
  "hanoi",
  "danang",
  "haiphong",
  "hue",
  "cantho",
  // 28 provinces (alphabetical)
  "angiang",
  "bacninh",
  "camau",
  "caobang",
  "daklak",
  "dienbien",
  "dongnai",
  "dongthap",
  "gialai",
  "hatinh",
  "hungyen",
  "khanhhoa",
  "laichau",
  "lamdong",
  "langson",
  "laocai",
  "nghean",
  "ninhbinh",
  "phutho",
  "quangngai",
  "quangninh",
  "quangtri",
  "sonla",
  "tayninh",
  "thainguyen",
  "thanhhoa",
  "tuyenquang",
  "vinhlong",
] as const;

export type Area = (typeof AREAS)[number];

/** Meal time slot a dish is best eaten in; drives the time filter that follows the clock. */
export type MealSlot = "morning" | "noon" | "afternoon" | "evening";
/** Inclusive hour ranges (24h): 6–9, 10–14, 15–18, 19–22. Hours 23–5 fall outside every slot. */
export const MEAL_SLOTS: { key: MealSlot; from: number; to: number }[] = [
  { key: "morning", from: 6, to: 9 },
  { key: "noon", from: 10, to: 14 },
  { key: "afternoon", from: 15, to: 18 },
  { key: "evening", from: 19, to: 22 },
];
export const slotForHour = (hour: number): MealSlot | null =>
  MEAL_SLOTS.find((s) => hour >= s.from && hour <= s.to)?.key ?? null;

export interface TasteMetric {
  label: string;
  score: number;
  note?: string;
}

export interface ReviewComment {
  id: string;
  author: Author;
  badge?: string;
  meta: string;
  content: string;
  helpful: number;
  photo?: { src: string; caption: string };
  /** Community posts: star rating (if any) and ISO date; `meta` is empty and the UI formats these. */
  rating?: number;
  createdAt?: string;
  replies?: ReviewComment[];
}

export interface Review {
  slug: string;
  dish: string;
  spot: string;
  /** Page of the spot (/spots/:slug); missing only for reviews not linked yet */
  spotSlug?: string;
  cuisine: string;
  price: PriceLevel;
  neighborhood: string;
  area: Area;
  distanceKm: number;
  rating: number;
  badge?: string;
  image: string;
  /** Additional gallery photos for this review (carousel on the review page). */
  gallery?: { src: string; caption: string }[];
  quote: string;
  tags: string[];
  categories: Category[];
  /** Time slots this dish is served / best eaten in. */
  slots: MealSlot[];
  author: Author;
  likes: number;
  comments: number;
  /** Small Taste / Value / Vibe summary shown on some cards */
  quickScores?: { taste: number; value: number; vibe: number };
  /** Lower number = more recent (mock data has no real dates) */
  recency: number;
  /** Full write-up for the detail page. Reviews without it show a shorter page. */
  detail?: ReviewDetail;
  /** Community threads attached to the review outside its write-up (e.g. sidebar debates). */
  threads?: ReviewComment[];
}

export interface ReviewDetail {
  nativeName?: string;
  address: string;
  hours: string[];
  transit?: string;
  phone?: string;
  highlights: string[];
  gallery: { src: string; caption: string }[];
  heroCaption?: { kicker: string; title: string; text: string };
  composite: number;
  metrics: TasteMetric[];
  dietaryTags: string[];
  tastedOn: string;
  body: string[];
  pullQuote: string;
  tips: { title: string; text: string }[];
  tasteProfile?: { label: string; value: number; text: string }[];
  discussion: ReviewComment[];
  totalLogs: number;
}

export interface Foodie {
  author: Author;
  bites: number;
  likes: string;
  topBadge?: boolean;
}

export interface Debate {
  /** Real comment ID in `review_comment` (anchor: `#comment-<id>`). */
  id: string;
  tag: string;
  /** ISO 8601 timestamp (`review_comment.created_at`); rendered dynamically via `<TimeAgo />`. */
  createdAt: string;
  question: string;
  answers: number;
  /** Rendered with the locale's wording, e.g. "120 votes" / "120 lượt bình chọn". */
  stat: { kind: "votes" | "likes"; count: number };
  /** Review the comment is posted on. */
  slug: string;
  author: Author;
}


/** Feed filter chip; "all" is the catch-all entry. */
export interface CategoryOption {
  key: Category | "all";
  label: string;
}

/** A restaurant / stall, with stats computed from its reviews (njs table `spot`). */
export interface Spot {
  slug: string;
  name: string;
  address: string;
  area: Area;
  cuisine?: string;
  price?: PriceLevel;
  phone?: string;
  hours?: string[];
  /** Own cover photo, else the newest review's photo */
  image: string;
  /** The spot's own cover photo, if an admin set one (what the admin form edits) */
  customImage?: string;
  description?: string;
  verified: boolean;
  reviewCount: number;
  /** Average review rating (0 when there are no reviews) */
  rating: number;
}

/** Everything the site needs for one locale, as returned by the API (GET /content?lang=xx). */
export interface ContentBundle {
  lang: "en" | "vi";
  reviews: Review[];
  spots: Spot[];
  categories: CategoryOption[];
  topFoodies: Foodie[];
  debates: Debate[];
  quickTags: string[];
  neighborhoods: string[];
}

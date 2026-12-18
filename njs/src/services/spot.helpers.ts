import { EntityManager, IsNull } from 'typeorm';
import { generated } from '../data/reviews.data';
import { Spot } from '../entity/spot.entity';
import { Review } from '../entity/review.entity';
import type {
  MealSlot,
  Spot as SpotDto,
} from '../interface/review.interface';
import { slugify } from '../utils/slugify';

const SLOT_RANGES: { key: MealSlot; from: number; to: number }[] = [
  { key: 'morning', from: 6, to: 10 },
  { key: 'noon', from: 10, to: 15 },
  { key: 'afternoon', from: 15, to: 19 },
  { key: 'evening', from: 19, to: 23 },
];

function parseHourToken(hourStr: string, minStr?: string, ampm?: string): number {
  let h = Number(hourStr);
  const m = minStr ? Number(minStr) : 0;
  if (ampm) {
    const lower = ampm.toLowerCase();
    if (lower === 'pm' && h < 12) h += 12;
    if (lower === 'am' && h === 12) h = 0;
  }
  return h + m / 60;
}

/**
 * Infers matching meal time slots from a spot's human-readable opening hours
 * (e.g. "6:00–13:00", "Dinner: 5:30 PM – 11:00 PM"). Returns empty when no hours can be parsed.
 */
export function inferSlotsFromHours(hours?: string[] | null): MealSlot[] {
  if (!hours?.length) return [];
  const ranges: [number, number][] = [];
  const re =
    /(\d{1,2})(?::(\d{2}))?\s*(AM|PM|am|pm)?\s*[-–—]\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM|am|pm)?/g;
  for (const line of hours) {
    for (const m of line.matchAll(re)) {
      const start = parseHourToken(m[1], m[2], m[3]);
      const end = parseHourToken(m[4], m[5], m[6]);
      if (Number.isNaN(start) || Number.isNaN(end)) continue;
      if (end > start) {
        ranges.push([start, end]);
      } else {
        // Overnight hours (e.g. 18:00 - 02:00)
        ranges.push([start, 24], [0, end]);
      }
    }
  }
  if (!ranges.length) return [];
  const matchWithMinOverlap = (minOverlap: number): MealSlot[] =>
    SLOT_RANGES.filter(({ from, to }) =>
      ranges.some(([s, e]) => Math.min(e, to) - Math.max(s, from) >= minOverlap),
    ).map((s) => s.key);
  const strong = matchWithMinOverlap(1.5);
  return strong.length ? strong : matchWithMinOverlap(0.25);
}

// Spot helpers shared by ContentService (new reviews, startup backfill, the content bundle) and
// SpotService (admin CRUD). Plain functions so the two services don't import each other.

/** Cover used when neither the spot nor any of its reviews has a photo. */
const FALLBACK_IMAGE = '/img/counter.jpg';

/** Reviews posted through the form before spots existed have this placeholder cuisine. */
const COMMUNITY_CUISINE = 'Community Bite';

type ReviewStats = Pick<Review, 'spotId' | 'rating' | 'image' | 'recency'>;

/** Spot rows + review stats -> what the API serves (sorted by name). */
export function toSpotDtos(spots: Spot[], reviews: ReviewStats[]): SpotDto[] {
  const bySpot = new Map<string, ReviewStats[]>();
  for (const r of reviews) {
    if (!r.spotId) continue;
    bySpot.set(r.spotId, [...(bySpot.get(r.spotId) ?? []), r]);
  }
  return spots
    .map((s) => {
      const list = bySpot.get(s.id) ?? [];
      const newest = [...list].sort((a, b) => a.recency - b.recency)[0];
      const rating = list.length
        ? list.reduce((sum, r) => sum + r.rating, 0) / list.length
        : 0;
      return {
        slug: s.slug,
        name: s.name,
        address: s.address,
        area: s.area,
        ...(s.cuisine && { cuisine: s.cuisine }),
        ...(s.price && { price: s.price }),
        ...(s.phone && { phone: s.phone }),
        ...(s.hours?.length && { hours: s.hours }),
        image: s.image ?? newest?.image ?? FALLBACK_IMAGE,
        ...(s.image && { customImage: s.image }),
        ...(s.description && { description: s.description }),
        verified: s.verified,
        reviewCount: list.length,
        rating: Math.round(rating * 10) / 10,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'vi'));
}

/** "Phở Bếp Xưa" -> "pho-bep-xua", or "-2", "-3"... when taken. */
export async function freeSlug(
  em: EntityManager,
  name: string,
  exceptId?: string,
) {
  const base = slugify(name) || 'spot';
  for (let i = 1; ; i++) {
    const slug = i === 1 ? base : `${base}-${i}`;
    const taken = await em.findOneBy(Spot, { slug });
    if (!taken || taken.id === exceptId) return slug;
  }
}

/**
 * Spot for a new review: the picked one (slug), else the spot with that name (the MySQL collation
 * ignores case and accents), else a new unverified spot the admins will see in their list.
 */
export async function findOrCreateSpot(
  em: EntityManager,
  name: string,
  slug?: string,
  defaults: Partial<Spot> = {},
): Promise<Spot> {
  if (slug) {
    const picked = await em.findOneBy(Spot, { slug });
    if (picked) return picked;
  }
  const trimmed = name.trim();
  const existing = await em.findOneBy(Spot, { name: trimmed });
  if (existing) return existing;
  return em.save(
    em.create(Spot, {
      area: 'hochiminh',
      address: '',
      verified: false,
      ...defaults,
      name: trimmed,
      slug: await freeSlug(em, trimmed),
    }),
  );
}

const LEGACY_HCMC_AREAS = ['district1', 'district3', 'district5', 'thaodien'];

/**
 * Migrates pre-2025 HCMC district area slugs (`district1/3/5/thaodien`) and, on a single-city
 * legacy database, distributes the generated seed reviews & their linked spots across all 34
 * provinces/cities of Vietnam so switching locations never yields an empty feed. Idempotent.
 */
export async function migrateLegacyAreas(em: EntityManager): Promise<number> {
  const [{ distinctAreas }] = (await em.query(
    'SELECT COUNT(DISTINCT area) AS distinctAreas FROM review',
  )) as [{ distinctAreas: string | number }];
  const [{ legacyCount }] = (await em.query(
    `SELECT COUNT(*) AS legacyCount FROM review WHERE area IN ('district1','district3','district5','thaodien')`,
  )) as [{ legacyCount: string | number }];

  let updated = 0;

  // If the DB still has legacy district slugs or only 1 province populated, sync generated seed rows to 34 provinces
  if (Number(legacyCount) > 0 || Number(distinctAreas) <= 1) {
    const bySlug = new Map(generated.reviews.map((r) => [r.slug, r]));
    const rows = await em.find(Review, {
      select: { id: true, slug: true, spotId: true, area: true },
    });
    const updatedSpots = new Set<string>();
    for (const row of rows) {
      const seed = bySlug.get(row.slug);
      if (!seed) continue;
      if (row.area !== seed.area) {
        await em.update(
          Review,
          { id: row.id },
          { area: seed.area, neighborhood: seed.neighborhood },
        );
        updated++;
      }
      if (row.spotId && !updatedSpots.has(row.spotId)) {
        updatedSpots.add(row.spotId);
        await em.update(
          Spot,
          { id: row.spotId },
          { area: seed.area, address: seed.neighborhood },
        );
      }
    }
  }

  // Any remaining legacy HCMC rows (showcase reviews, user-created reviews/spots) -> 'hochiminh'
  const [reviewsRes, spotsRes] = await Promise.all([
    em
      .createQueryBuilder()
      .update(Review)
      .set({ area: 'hochiminh' })
      .where('area IN (:...legacy)', { legacy: LEGACY_HCMC_AREAS })
      .execute(),
    em
      .createQueryBuilder()
      .update(Spot)
      .set({ area: 'hochiminh' })
      .where('area IN (:...legacy)', { legacy: LEGACY_HCMC_AREAS })
      .execute(),
  ]);
  return updated + (reviewsRes.affected ?? 0) + (spotsRes.affected ?? 0);
}

/**
 * Links every review that has no spot yet (seeded content, reviews from before spots existed) to a
 * spot with its name, creating the spot from the review's own details. Returns how many were linked.
 */
export async function linkReviewsToSpots(em: EntityManager): Promise<number> {
  const orphans = await em.find(Review, {
    where: { spotId: IsNull() },
    order: { sortOrder: 'ASC' },
  });
  for (const r of orphans) {
    const curated = r.cuisine !== COMMUNITY_CUISINE;
    const spot = await findOrCreateSpot(em, r.spot, undefined, {
      address: curated ? r.neighborhood : '',
      area: r.area,
      cuisine: curated ? r.cuisine : null,
      price: curated ? r.price : null,
      phone: null,
      hours: null,
      verified: curated,
    });
    await em.update(Review, { id: r.id }, { spotId: spot.id, spot: spot.name });
  }
  return orphans.length;
}

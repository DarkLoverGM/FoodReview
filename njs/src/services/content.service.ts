import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import type {
  Author,
  CategoryOption,
  ContentBundle,
  Debate,
  Foodie,
  Locale,
  Review as ReviewDto,
  ReviewComment as ReviewCommentDto,
  ReviewDetail,
} from '../interface/review.interface';
import { deepMerge, type DeepPartial } from '../data/deep-merge';
import { Review } from '../entity/review.entity';
import { ReviewAuthor } from '../entity/review-author.entity';
import { ReviewCategory } from '../entity/review-category.entity';
import { ReviewComment } from '../entity/review-comment.entity';
import { ReviewDetailEntity } from '../entity/review-detail.entity';
import { QuickTag } from '../entity/quick-tag.entity';
import { Spot } from '../entity/spot.entity';
import {
  findOrCreateSpot,
  inferSlotsFromHours,
  linkReviewsToSpots,
  migrateLegacyAreas,
  toSpotDtos,
} from './spot.helpers';
import { seedContent } from '../seed/content.seed';
import {
  seedMissingReviewComments,
  syncReviewRatings,
} from '../seed/seed-comments';
import { buildCuratedGallery } from '../seed/gallery.helpers';
import type {
  CreateCommentDto,
  CreateReviewDto,
  FeedQueryDto,
  FeedSort,
} from '../DTO/request.dto';
import { slugify } from '../utils/slugify';
import { RealtimeGateway } from '../gateway/realtime.gateway';
import { NotificationService } from './notification.service';

/** Maximum number of recent discussions featured in the sidebar's "Tasting Debates" widget. */
const DEBATES_LIMIT = 3;
/** Number of top authors featured in the sidebar's "Top Foodies" widget (matches top 3 of /foodies). */
const TOP_FOODIES_LIMIT = 3;
/** Top-level comments bundled per review in GET /content & GET /content/feed (full list comes from GET /content/reviews/:slug/comments). */
const BUNDLE_COMMENT_PREVIEW = 3;
/** Target minimum number of extra gallery photos per review (plus the hero image = 5 total slides). */
const MIN_GALLERY_PHOTOS = 4;

/** English row + the requested locale's translation (only translated fields are stored). */
function localize<T>(
  base: T,
  translations: Partial<Record<string, unknown>> | null,
  lang: Locale,
): T {
  return lang === 'en'
    ? base
    : deepMerge(base, translations?.[lang] as DeepPartial<T> | undefined);
}

function toAuthor(a: ReviewAuthor): Author {
  return {
    id: a.id,
    name: a.name,
    avatar: a.avatar,
    ...(a.avatarPosition != null && { avatarPosition: a.avatarPosition }),
    ...(a.verified != null && { verified: a.verified }),
    ...(a.title != null && { title: a.title }),
  };
}

/** Minimum number of community reviews (`comments`) required to qualify for top-rated ranking. */
const MIN_RATING_REVIEWS = 50;
/** Prior mean rating used in the Bayesian weighted rating formula (IMDb-style). */
const BAYESIAN_PRIOR_RATING = 4.4;

const weightedRating = (r: ReviewDto) =>
  (r.comments * r.rating + MIN_RATING_REVIEWS * BAYESIAN_PRIOR_RATING) /
  (r.comments + MIN_RATING_REVIEWS);

/**
 * Top-rated comparator:
 *  1. Qualified tier (`comments >= MIN_RATING_REVIEWS`) always ranks above unqualified items.
 *  2. Within each tier, rank by Bayesian weighted rating (balances score & review volume).
 *  3. Tie-breakers: raw rating, review count, likes.
 */
const compareByRating = (a: ReviewDto, b: ReviewDto) => {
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

/** Feed orders (same as the blog-app's sort menu). */
const FEED_SORTERS: Record<FeedSort, (a: ReviewDto, b: ReviewDto) => number> = {
  trending: (a, b) => b.likes + b.comments - (a.likes + a.comments),
  recent: (a, b) => a.recency - b.recency,
  rating: compareByRating,
  closest: (a, b) => a.distanceKm - b.distanceKm,
};

/** Seconds a built bundle is reused; edits made straight in the DB (e.g. phpMyAdmin) show up after this. */
const CACHE_TTL_MS = Number(process.env.CONTENT_CACHE_TTL ?? 60) * 1000;

// Serves the Tastewave review content from MySQL (review_* tables) per locale.
// Bundles are kept in memory for CACHE_TTL_MS; writes through this service call invalidate().
@Injectable()
export class ContentService implements OnApplicationBootstrap {
  private readonly logger = new Logger(ContentService.name);
  private readonly cache = new Map<
    Locale,
    { at: number; bundle: Promise<ContentBundle> }
  >();

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    @InjectRepository(Review) private readonly reviews: Repository<Review>,
    @InjectRepository(ReviewAuthor)
    private readonly authors: Repository<ReviewAuthor>,
    @InjectRepository(ReviewComment)
    private readonly comments: Repository<ReviewComment>,
    @InjectRepository(ReviewCategory)
    private readonly categories: Repository<ReviewCategory>,
    @InjectRepository(QuickTag)
    private readonly quickTags: Repository<QuickTag>,
    @InjectRepository(Spot) private readonly spots: Repository<Spot>,
    private readonly realtime: RealtimeGateway,
    private readonly notifications: NotificationService,
  ) {}

  /** First start on an empty database: load the bundled content (SEED_ON_BOOT=false disables it). */
  async onApplicationBootstrap() {
    if (process.env.SEED_ON_BOOT !== 'false' && !(await this.reviews.count()))
      await this.seed();
    // Migrate legacy HCMC district slugs -> 'hochiminh', link orphan reviews to spots, backfill missing comments, and sync ratings (idempotent)
    const { migrated, linked, backfilledComments, syncedRatings } =
      await this.dataSource.transaction(async (em) => ({
        migrated: await migrateLegacyAreas(em),
        linked: await linkReviewsToSpots(em),
        backfilledComments: await seedMissingReviewComments(em),
        syncedRatings: await syncReviewRatings(em),
      }));
    if (migrated || linked || backfilledComments || syncedRatings) {
      this.invalidate();
      if (migrated)
        this.logger.log(
          `Migrated ${migrated} legacy area record(s) to hochiminh`,
        );
      if (linked) this.logger.log(`Linked ${linked} review(s) to spots`);
      if (backfilledComments)
        this.logger.log(
          `Seeded ${backfilledComments} missing community comment(s)`,
        );
      if (syncedRatings)
        this.logger.log(
          `Synced live average rating for ${syncedRatings} review(s)`,
        );
    }
  }

  /** Wipes and reloads the review content from src/data. */
  async seed() {
    const counts = await this.dataSource.transaction(async (em) => {
      const seeded = await seedContent(em);
      return { ...seeded, linkedToSpots: await linkReviewsToSpots(em) };
    });
    this.invalidate();
    this.logger.log(`Seeded review content: ${JSON.stringify(counts)}`);
    return counts;
  }

  invalidate() {
    this.cache.clear();
  }

  getContent(lang: Locale): Promise<ContentBundle> {
    const hit = this.cache.get(lang);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.bundle;
    const bundle = this.build(lang);
    this.cache.set(lang, { at: Date.now(), bundle });
    bundle.catch(() => this.cache.delete(lang)); // don't keep a failed build
    return bundle;
  }

  async getReviews(lang: Locale): Promise<ReviewDto[]> {
    return (await this.getContent(lang)).reviews;
  }

  /**
   * One page of the review feed, filtered and sorted like the blog-app's filter bar.
   * Works on the cached bundle (no extra queries); `cursor` is an offset into the filtered list.
   */
  async getFeed(lang: Locale, f: FeedQueryDto) {
    const limit = f.limit ?? 6;
    const cursor = f.cursor ?? 0;
    const q = f.q?.trim().toLowerCase();
    const spot = f.spot?.trim().toLowerCase();
    const filtered = (await this.getReviews(lang))
      .filter((r) => r.slug !== f.exclude)
      // A specific spot wins over the area
      .filter((r) =>
        spot ? r.spot.toLowerCase() === spot : !f.area || r.area === f.area,
      )
      .filter((r) => !f.slot || r.slots.includes(f.slot as never))
      .filter((r) => !f.category || r.categories.includes(f.category as never))
      .filter((r) => !f.minRating || r.rating >= 4.5)
      .filter((r) => !f.price || r.price === f.price)
      .filter((r) => f.maxDistance == null || r.distanceKm <= f.maxDistance)
      .filter(
        (r) =>
          !q ||
          [r.dish, r.spot, r.cuisine, r.neighborhood, ...r.tags].some((x) =>
            x.toLowerCase().includes(q),
          ),
      )
      .sort(FEED_SORTERS[f.sort ?? 'trending']);
    const items = filtered.slice(cursor, cursor + limit);
    const next = cursor + items.length;
    return {
      items,
      nextCursor: next < filtered.length ? next : null,
      total: filtered.length,
    };
  }

  async getSlugs(): Promise<string[]> {
    const rows = await this.reviews.find({
      select: { slug: true },
      order: { sortOrder: 'ASC' },
    });
    return rows.map((r) => r.slug);
  }

  async getReview(lang: Locale, slug: string): Promise<ReviewDto> {
    const review = (await this.getReviews(lang)).find((r) => r.slug === slug);
    if (!review) throw new NotFoundException('Review not found');
    const discussion = await this.getReviewComments(lang, slug);
    if (review.detail) {
      return { ...review, detail: { ...review.detail, discussion } };
    }
    return { ...review, threads: discussion };
  }

  /** Full, localized discussion tree (every top-level comment + nested replies) for one review. */
  async getReviewComments(
    lang: Locale,
    slug: string,
  ): Promise<ReviewCommentDto[]> {
    const review = await this.reviews.findOne({
      where: { slug },
      select: { id: true },
    });
    if (!review) throw new NotFoundException('Review not found');

    const [commentRows, authorRows] = await Promise.all([
      this.comments.find({
        where: { reviewId: review.id },
        order: { sortOrder: 'ASC', createdAt: 'ASC' },
      }),
      this.authors.find(),
    ]);

    const authors = new Map(authorRows.map((a) => [a.id, toAuthor(a)]));
    const author = (id: string): Author =>
      authors.get(id) ?? { id, name: 'Foodie', avatar: '' };

    const repliesOf = new Map<string, ReviewComment[]>();
    const roots: ReviewComment[] = [];
    for (const c of commentRows) {
      if (c.parentId) {
        const list = repliesOf.get(c.parentId);
        if (list) list.push(c);
        else repliesOf.set(c.parentId, [c]);
      } else {
        roots.push(c);
      }
    }

    const toComment = (c: ReviewComment): ReviewCommentDto => {
      const base: ReviewCommentDto = {
        id: c.id,
        author: author(c.authorId),
        ...(c.badge != null && { badge: c.badge }),
        meta: c.meta,
        content: c.content,
        helpful: c.helpful,
        ...(c.photo && { photo: c.photo }),
        ...(c.rating != null && { rating: c.rating }),
        createdAt: c.createdAt.toISOString(),
      };
      const replies = (repliesOf.get(c.id) ?? []).map(toComment);
      return {
        ...localize(base, c.translations, lang),
        ...(replies.length && { replies }),
      };
    };

    return roots.map(toComment);
  }

  /** New comment (or reply) by a signed-in user; newest top-level comments come first. */
  async addComment(userId: string, slug: string, dto: CreateCommentDto) {
    const review = await this.reviews.findOneBy({ slug });
    if (!review) throw new NotFoundException('Review not found');
    let parent: ReviewComment | null = null;
    if (dto.parentId) {
      parent = await this.comments.findOneBy({ id: dto.parentId });
      if (!parent || parent.reviewId !== review.id)
        throw new BadRequestException('Unknown parent comment');
    }
    const now = Math.floor(Date.now() / 1000);
    const comment = await this.comments.save(
      this.comments.create({
        id: randomUUID(),
        reviewId: review.id,
        parentId: dto.parentId ?? null,
        authorId: userId, // review_author row shares the user's id (AuthService)
        userId,
        meta: '',
        content: dto.content.trim(),
        helpful: 0,
        rating: dto.parentId ? null : (dto.rating ?? null),
        photo: dto.photo ? { src: dto.photo, caption: '' } : null,
        // roots: newest first (ascending sort), replies: oldest first
        sortOrder: dto.parentId ? now : -now,
      }),
    );
    await this.reviews.increment({ id: review.id }, 'commentCount', 1);
    await this.dataSource
      .createQueryBuilder()
      .update(ReviewDetailEntity)
      .set({ totalLogs: () => 'total_logs + 1' })
      .where('reviewId = :reviewId', { reviewId: review.id })
      .execute();
    const updatedReview = await this.reviews.findOne({
      where: { id: review.id },
      select: { commentCount: true, rating: true },
    });
    const commentCount = updatedReview?.commentCount ?? review.commentCount + 1;

    // Recalculate live average rating whenever a top-level comment carries a star rating
    let updatedRating: number | undefined;
    let ratedCount = 0;
    if (!dto.parentId && dto.rating != null) {
      const agg = await this.comments
        .createQueryBuilder('c')
        .select('AVG(c.rating)', 'avgRating')
        .addSelect('COUNT(*)', 'ratedCount')
        .where('c.reviewId = :reviewId', { reviewId: review.id })
        .andWhere('c.parentId IS NULL')
        .andWhere('c.rating IS NOT NULL')
        .getRawOne<{ avgRating: string | null; ratedCount: string }>();
      if (agg?.avgRating != null) {
        ratedCount = Number(agg.ratedCount ?? 0);
        updatedRating = Math.min(
          5,
          Math.max(1, Math.round(Number(agg.avgRating) * 10) / 10),
        );
        await this.reviews.update({ id: review.id }, { rating: updatedRating });
      }
    }
    this.invalidate();

    // Live: everyone on this review page sees it; feed cards update their count & rating; the person replied to / the review's author is notified
    const author = await this.authors.findOneBy({ id: userId });
    const live: ReviewCommentDto = {
      id: comment.id,
      author: author
        ? toAuthor(author)
        : { id: userId, name: 'Foodie', avatar: '' },
      meta: '',
      content: comment.content,
      helpful: 0,
      ...(comment.photo && { photo: comment.photo }),
      ...(comment.rating != null && { rating: comment.rating }),
      createdAt: comment.createdAt.toISOString(),
    };
    this.realtime.emitToReview(slug, 'comment:new', {
      slug,
      parentId: comment.parentId,
      comment: live,
    });
    this.realtime.emitAll('review:comments', { slug, comments: commentCount });
    if (updatedRating !== undefined) {
      this.realtime.emitAll('review:rating', {
        slug,
        rating: updatedRating,
        ratedCount,
      });
    }
    const recipient = parent ? parent.userId : review.authorId;
    if (recipient)
      this.notifications.notify({
        userId: recipient,
        type: parent ? 'reply' : 'comment',
        actorId: userId,
        reviewSlug: slug,
        commentId: comment.id,
        excerpt: comment.content,
      });
    return {
      id: comment.id,
      createdAt: comment.createdAt.toISOString(),
      commentCount,
      ...(updatedRating !== undefined && { rating: updatedRating }),
    };
  }

  /** New review from the "Post a Bite" form; it becomes the most recent one in the feed. */
  async createReview(userId: string, dto: CreateReviewDto) {
    const dish = dto.dish.trim();
    const notes = dto.notes.trim();
    const spotName = dto.spot.trim();
    if (!dish || !notes || !spotName) {
      throw new BadRequestException('Dish, spot, and notes are required');
    }

    // Ensure the author profile exists before inserting (protects against FK failure if a user row predates review_author)
    if (!(await this.authors.existsBy({ id: userId }))) {
      await this.authors
        .createQueryBuilder()
        .insert()
        .values({ id: userId, name: 'Foodie', avatar: '' })
        .orIgnore()
        .execute();
    }

    // Picked or known spot, else a new unverified one the admins will complete
    const spot = await this.dataSource.transaction((em) =>
      findOrCreateSpot(em, spotName, dto.spotSlug),
    );
    const base = slugify(`${dish}-${spot.name}`) || 'bite';
    let slug = base;
    for (let i = 2; await this.reviews.existsBy({ slug }); i++)
      slug = `${base}-${i}`;

    const { min, max } = (await this.reviews
      .createQueryBuilder('r')
      .select('MIN(r.recency)', 'min')
      .addSelect('MAX(r.sort_order)', 'max')
      .getRawOne<{ min: number | null; max: number | null }>()) ?? {
      min: 0,
      max: 0,
    };

    const requestedSlots = dto.slots?.length ? [...new Set(dto.slots)] : [];
    const inferredSlots = requestedSlots.length
      ? requestedSlots
      : inferSlotsFromHours(spot.hours);
    const slots = inferredSlots.length
      ? inferredSlots
      : (['morning', 'noon', 'afternoon', 'evening'] as const).slice();

    await this.reviews.insert({
      slug,
      dish,
      spot: spot.name,
      spotId: spot.id,
      cuisine: spot.cuisine ?? 'Community Bite',
      price: spot.price ?? 1,
      neighborhood: spot.address || 'Ho Chi Minh City',
      area: spot.area,
      distanceKm: 0,
      rating: dto.rating,
      badge: null,
      image: dto.image ?? '/img/counter.jpg',
      gallery: dto.gallery?.length
        ? dto.gallery.map((src) => ({ src, caption: dish }))
        : null,
      quote: notes,
      tags: dto.tags ?? [],
      categories: [],
      slots,
      authorId: userId,
      likes: 0,
      commentCount: 0,
      scoreTaste: dto.scoreTaste ?? null,
      scoreValue: dto.scoreValue ?? null,
      scoreVibe: dto.scoreVibe ?? null,
      recency: Number(min ?? 0) - 0.1,
      sortOrder: Number(max ?? 0) + 1,
    });
    this.invalidate();
    return { slug };
  }

  private async build(lang: Locale): Promise<ContentBundle> {
    const [
      authorRows,
      reviewRows,
      commentRows,
      categoryRows,
      quickTagRows,
      spotRows,
    ] = await Promise.all([
      this.authors.find(),
      this.reviews.find({
        relations: { detail: true, translations: true },
        order: { sortOrder: 'ASC' },
      }),
      this.comments.find({ order: { sortOrder: 'ASC', createdAt: 'ASC' } }),
      this.categories.find({ order: { sortOrder: 'ASC' } }),
      this.quickTags.find({ order: { sortOrder: 'ASC' } }),
      this.spots.find(),
    ]);
    const spotById = new Map(spotRows.map((s) => [s.id, s]));

    const authors = new Map(authorRows.map((a) => [a.id, toAuthor(a)]));
    const author = (id: string): Author =>
      authors.get(id) ?? { id, name: 'Foodie', avatar: '' };

    // Discussion: comment rows -> nested, localized threads per review
    const repliesOf = new Map<string, ReviewComment[]>();
    const rootsOf = new Map<string, ReviewComment[]>();
    for (const c of commentRows) {
      const [map, key] = c.parentId
        ? [repliesOf, c.parentId]
        : [rootsOf, c.reviewId];
      map.set(key, [...(map.get(key) ?? []), c]);
    }
    const toComment = (c: ReviewComment): ReviewCommentDto => {
      const base: ReviewCommentDto = {
        id: c.id,
        author: author(c.authorId),
        ...(c.badge != null && { badge: c.badge }),
        meta: c.meta,
        content: c.content,
        helpful: c.helpful,
        ...(c.photo && { photo: c.photo }),
        ...(c.rating != null && { rating: c.rating }),
        createdAt: c.createdAt.toISOString(),
      };
      const replies = (repliesOf.get(c.id) ?? []).map(toComment);
      return {
        ...localize(base, c.translations, lang),
        ...(replies.length && { replies }),
      };
    };

    const reviewById = new Map<string, ReviewDto>();
    // Other dishes at the same spot provide real extra photos for that spot's reviews
    const spotPhotos = new Map<string, { src: string; caption: string; reviewId: string }[]>();
    for (const r of reviewRows) {
      if (!r.spotId) continue;
      const list = spotPhotos.get(r.spotId);
      const entry = { src: r.image, caption: r.dish, reviewId: r.id };
      if (list) list.push(entry);
      else spotPhotos.set(r.spotId, [entry]);
    }
    const reviews: ReviewDto[] = reviewRows.map((r) => {
      const spot = r.spotId ? spotById.get(r.spotId) : null;
      const base: ReviewDto = {
        slug: r.slug,
        dish: r.dish,
        spot: spot?.name || r.spot,
        ...(spot && { spotSlug: spot.slug }),
        cuisine: r.cuisine,
        price: r.price,
        neighborhood: r.neighborhood,
        area: r.area,
        distanceKm: r.distanceKm,
        rating: r.rating,
        ...(r.badge != null && { badge: r.badge }),
        image: r.image,
        quote: r.quote,
        tags: r.tags,
        categories: r.categories,
        slots: r.slots,
        author: author(r.authorId),
        likes: r.likes,
        comments: r.commentCount,
        ...(r.scoreTaste != null &&
          r.scoreValue != null &&
          r.scoreVibe != null && {
            quickScores: {
              taste: Number(r.scoreTaste),
              value: Number(r.scoreValue),
              vibe: Number(r.scoreVibe),
            },
          }),
        recency: r.recency,
        ...(r.detail && {
          detail: {
            nativeName: r.detail.nativeName ?? undefined,
            address: spot?.address || r.neighborhood,
            hours: spot?.hours ?? [],
            phone: spot?.phone ?? undefined,
            transit: r.detail.transit ?? undefined,
            highlights: r.detail.highlights ?? [],
            gallery: r.detail.gallery,
            heroCaption: r.detail.heroCaption ?? undefined,
            composite: r.detail.composite,
            metrics: r.detail.metrics,
            dietaryTags: r.detail.dietaryTags,
            tastedOn: r.detail.tastedOn,
            body: r.detail.body,
            pullQuote: r.detail.pullQuote,
            tips: r.detail.tips,
            tasteProfile: r.detail.tasteProfile ?? undefined,
            totalLogs: r.detail.totalLogs,
            discussion: [],
          } as ReviewDetail,
        }),
      };

      // Apply translation from relational review_translation if not English
      if (lang !== 'en' && r.translations?.length) {
        const tr = r.translations.find((t) => t.locale === lang);
        if (tr) {
          if (tr.dish) base.dish = tr.dish;
          if (tr.quote) base.quote = tr.quote;
          if (tr.badge != null) base.badge = tr.badge;
          if (tr.cuisine) base.cuisine = tr.cuisine;
          if (tr.tags) base.tags = tr.tags;
          if (base.detail && tr.detail) {
            base.detail = deepMerge(base.detail, tr.detail);
          }
        }
      }

      // Build a multi-photo gallery for every review:
      // 1) editorial detail.gallery, 2) author-uploaded r.gallery, 3) community comment photos,
      // 4) other dish photos at the same spot, 5) curated category-matched photos up to MIN_GALLERY_PHOTOS.
      const seenSrcs = new Set<string>([base.image]);
      const gallery: { src: string; caption: string }[] = [];
      const pushPhoto = (src: string, caption: string) => {
        if (!src || seenSrcs.has(src)) return;
        seenSrcs.add(src);
        gallery.push({ src, caption });
      };
      for (const g of base.detail?.gallery ?? []) pushPhoto(g.src, g.caption);
      for (const g of r.gallery ?? []) pushPhoto(g.src, g.caption || base.dish);
      const reviewRoots = rootsOf.get(r.id) ?? [];
      for (const c of reviewRoots) {
        if (c.photo?.src) {
          const localized = localize(
            { photo: c.photo },
            c.translations as Partial<Record<string, unknown>> | null,
            lang,
          );
          pushPhoto(
            c.photo.src,
            localized.photo?.caption ||
              (lang === 'vi'
                ? `Ảnh của ${author(c.authorId).name}`
                : `Photo by ${author(c.authorId).name}`),
          );
        }
      }
      if (r.spotId && gallery.length < MIN_GALLERY_PHOTOS) {
        for (const sp of spotPhotos.get(r.spotId) ?? []) {
          if (sp.reviewId !== r.id) pushPhoto(sp.src, sp.caption);
          if (gallery.length >= MIN_GALLERY_PHOTOS) break;
        }
      }
      if (gallery.length < MIN_GALLERY_PHOTOS) {
        const extra = buildCuratedGallery(
          r.slug,
          r.categories,
          seenSrcs,
          lang,
          MIN_GALLERY_PHOTOS - gallery.length,
        );
        for (const g of extra) pushPhoto(g.src, g.caption);
      }
      if (base.detail) base.detail.gallery = gallery;
      else if (gallery.length) base.gallery = gallery;

      const discussion = reviewRoots
        .slice(0, BUNDLE_COMMENT_PREVIEW)
        .map(toComment);
      if (base.detail) base.detail.discussion = discussion;
      const threads = base.detail ? [] : discussion;
      const dto = threads.length ? { ...base, threads } : base;
      reviewById.set(r.id, dto);
      return dto;
    });

    // Debates derived directly from real top-level rows in `review_comment`,
    // ordered strictly newest-first (with engagement as tie-breaker for equal timestamps).
    const countReplies = (id: string): number => {
      const direct = repliesOf.get(id) ?? [];
      return direct.reduce((sum, r) => sum + 1 + countReplies(r.id), 0);
    };
    const debates: Debate[] = commentRows
      .filter((c) => !c.parentId && reviewById.has(c.reviewId))
      .sort((a, b) => {
        const timeDiff = b.createdAt.getTime() - a.createdAt.getTime();
        if (timeDiff !== 0) return timeDiff;
        const engA = countReplies(a.id) * 2 + a.helpful;
        const engB = countReplies(b.id) * 2 + b.helpful;
        if (engB !== engA) return engB - engA;
        return a.sortOrder - b.sortOrder;
      })
      .slice(0, DEBATES_LIMIT)
      .map((c) => {
        const review = reviewById.get(c.reviewId)!;
        const localized = toComment(c);
        return {
          id: c.id,
          tag: localized.badge || review.spot,
          createdAt: c.createdAt.toISOString(),
          question: localized.content,
          answers: countReplies(c.id),
          stat: { kind: 'likes', count: c.helpful },
          slug: review.slug,
          author: localized.author,
        };
      });

    // Top foodies derived directly from real `review` rows (exact same ranking & totals as /foodies).
    const foodieStats = new Map<
      string,
      { author: Author; bites: number; likes: number }
    >();
    for (const r of reviews) {
      const cur = foodieStats.get(r.author.id);
      if (cur) {
        cur.bites += 1;
        cur.likes += r.likes;
      } else {
        foodieStats.set(r.author.id, {
          author: r.author,
          bites: 1,
          likes: r.likes,
        });
      }
    }
    const topFoodies: Foodie[] = [...foodieStats.values()]
      .sort((a, b) => b.bites - a.bites || b.likes - a.likes)
      .slice(0, TOP_FOODIES_LIMIT)
      .map((f, i) => ({
        author: f.author,
        bites: f.bites,
        likes: f.likes.toLocaleString(lang),
        ...(i === 0 && { topBadge: true }),
      }));

    const quickTags = quickTagRows.map((x) =>
      localize(x.name, x.translations, lang),
    );

    return {
      lang,
      reviews,
      spots: toSpotDtos(spotRows, reviewRows),
      categories: categoryRows.map((c) =>
        localize<CategoryOption>(
          { key: c.key, label: c.label },
          c.translations,
          lang,
        ),
      ),
      topFoodies,
      debates,
      quickTags,
      neighborhoods: [],
    };
  }
}

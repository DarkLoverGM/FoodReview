import type { EntityManager } from 'typeorm';
import type {
  Author,
  ReviewComment as ReviewCommentDto,
} from '../interface/review.interface';
import type { DeepPartial } from '../data/deep-merge';
import {
  authors,
  categories,
  debates,
  generated,
  quickTags,
  reviews,
  topFoodies,
} from '../data/reviews.data';
import { vi } from '../data/reviews.vi';
import { Review } from '../entity/review.entity';
import { ReviewDetailEntity } from '../entity/review-detail.entity';
import { ReviewTranslation } from '../entity/review-translation.entity';
import { ReviewAuthor } from '../entity/review-author.entity';
import { ReviewCategory } from '../entity/review-category.entity';
import { ReviewComment } from '../entity/review-comment.entity';
import { ReviewFoodie } from '../entity/review-foodie.entity';
import { QuickTag } from '../entity/quick-tag.entity';
import { Spot } from '../entity/spot.entity';
import { findOrCreateSpot } from '../services/spot.helpers';
import {
  seedMissingReviewComments,
  syncReviewRatings,
} from './seed-comments';

// Loads the review content from src/data (English base + Vietnamese overlay) into MySQL.
// Run it inside a transaction; it can be re-run any time (see the reset note below).

/** `{ vi: x }`, or null when there is nothing translated. */
const viOnly = <T>(x: T | undefined) =>
  x === undefined ||
  (typeof x === 'object' && x !== null && !Object.keys(x).length)
    ? null
    : { vi: x };

export async function seedContent(em: EntityManager) {
  // Drop legacy/obsolete tables if present
  await em.query('DROP TABLE IF EXISTS review_debate, review_list_item');

  // Children first (foreign keys)
  for (const entity of [
    ReviewFoodie,
    ReviewComment,
    ReviewTranslation,
    ReviewDetailEntity,
    Review,
    ReviewCategory,
    QuickTag,
  ]) {
    await em.createQueryBuilder().delete().from(entity).execute();
  }
  await em.query(
    'DELETE FROM review_author WHERE id NOT IN (SELECT id FROM USERS)',
  );

  // Authors
  const allAuthors = new Map<string, Author>();
  for (const a of Object.values(authors)) allAuthors.set(a.id, a);
  const authorOf = (a: Author) => {
    if (!allAuthors.has(a.id)) allAuthors.set(a.id, a);
    return a.id;
  };
  // Collect authors referenced anywhere (comments, replies, seeded debate comments) before inserting
  for (const r of reviews)
    for (const c of r.detail?.discussion ?? [])
      for (const x of [c, ...(c.replies ?? [])]) authorOf(x.author);
  for (const d of debates) authorOf(d.author);
  await em.insert(
    ReviewAuthor,
    [...allAuthors.values()].map((a) => ({
      id: a.id,
      name: a.name,
      avatar: a.avatar,
      avatarPosition: a.avatarPosition ?? null,
      verified: a.verified ?? null,
      title: a.title ?? null,
    })),
  );

  // Reviews + their detail, translations & discussion
  const reviewIdBySlug = new Map<string, string>();
  const comments: Partial<ReviewComment>[] = [];
  for (const [i, r] of reviews.entries()) {
    const tr = vi.reviews[r.slug] ?? generated.vi[r.slug];
    const discussion = r.detail?.discussion ?? [];
    const trDiscussion = tr?.detail?.discussion ?? [];

    const row = em.create(Review, {
      slug: r.slug,
      dish: r.dish,
      spot: r.spot,
      cuisine: r.cuisine,
      price: r.price,
      neighborhood: r.neighborhood,
      area: r.area,
      distanceKm: r.distanceKm,
      rating: r.rating,
      badge: r.badge ?? null,
      image: r.image,
      quote: r.quote,
      tags: r.tags,
      categories: r.categories,
      slots: r.slots,
      authorId: authorOf(r.author),
      likes: r.likes,
      commentCount: r.comments,
      scoreTaste: r.quickScores?.taste ?? null,
      scoreValue: r.quickScores?.value ?? null,
      scoreVibe: r.quickScores?.vibe ?? null,
      recency: r.recency,
      sortOrder: i,
    });
    const saved = await em.save(row);
    reviewIdBySlug.set(r.slug, saved.id);

    if (r.detail) {
      const {
        discussion: _disc,
        address,
        phone,
        hours,
        ...detail
      } = r.detail;
      // Preserve curated spot metadata (address, phone, hours) on the Spot row so it isn't lost on seed
      if (address || phone || hours?.length) {
        const spot = await findOrCreateSpot(em, r.spot, undefined, {
          address: address || r.neighborhood,
          area: r.area,
          cuisine: r.cuisine,
          price: r.price,
          phone: phone ?? null,
          hours: hours?.length ? hours : null,
          verified: true,
        });
        await em.update(
          Spot,
          { id: spot.id },
          {
            ...(address && { address }),
            ...(phone && { phone }),
            ...(hours?.length && { hours }),
          },
        );
        await em.update(Review, { id: saved.id }, { spotId: spot.id });
      }
      await em.insert(ReviewDetailEntity, {
        reviewId: saved.id,
        nativeName: detail.nativeName ?? null,
        transit: detail.transit ?? null,
        highlights: detail.highlights ?? null,
        gallery: detail.gallery,
        heroCaption: detail.heroCaption ?? null,
        composite: detail.composite,
        metrics: detail.metrics,
        dietaryTags: detail.dietaryTags,
        tastedOn: detail.tastedOn,
        body: detail.body,
        pullQuote: detail.pullQuote,
        tips: detail.tips,
        tasteProfile: detail.tasteProfile ?? null,
        totalLogs: detail.totalLogs,
      });
    }

    if (tr) {
      const {
        discussion: _trDiscussion,
        address: _ta,
        phone: _tp,
        hours: _th,
        ...trDetail
      } = tr.detail ?? {};
      await em.insert(ReviewTranslation, {
        reviewId: saved.id,
        locale: 'vi',
        dish: tr.dish ?? null,
        quote: tr.quote ?? null,
        badge: tr.badge ?? null,
        cuisine: tr.cuisine ?? null,
        tags: tr.tags ?? null,
        detail: Object.keys(trDetail).length ? (trDetail as any) : null,
      });
    }

    const seedNow = Date.now();
    const addComment = (
      c: ReviewCommentDto,
      t: DeepPartial<ReviewCommentDto> | undefined,
      order: number,
      parentId: string | null,
      createdAt: Date,
    ) => {
      const { replies: _replies, ...tText } = t ?? {};
      comments.push({
        id: c.id,
        reviewId: saved.id,
        parentId,
        authorId: authorOf(c.author),
        badge: c.badge ?? null,
        meta: c.meta,
        content: c.content,
        helpful: c.helpful,
        photo: c.photo ?? null,
        sortOrder: order,
        createdAt,
        translations: viOnly(
          t ? tText : undefined,
        ) as ReviewComment['translations'],
      });
      (c.replies ?? []).forEach((reply, k) =>
        addComment(
          reply,
          t?.replies?.[k],
          k,
          c.id,
          new Date(createdAt.getTime() + (k + 1) * 3_600_000),
        ),
      );
    };
    // Stagger editorial discussion comments earlier than seeded debates (1d, 3d, ...)
    discussion.forEach((c, j) =>
      addComment(
        c,
        trDiscussion[j],
        j,
        null,
        new Date(seedNow - (j * 2 + 1) * 24 * 3_600_000),
      ),
    );
  }
  // Seed initial debate topics as real review_comment rows with staggered created_at timestamps
  const debateSeedNow = Date.now();
  debates.forEach((d, idx) => {
    const reviewId = reviewIdBySlug.get(d.slug);
    if (!reviewId) return;
    const viDebate = vi.debates?.[idx];
    const createdAt = new Date(debateSeedNow - d.offsetMinutes * 60_000);
    comments.push({
      id: d.id,
      reviewId,
      parentId: null,
      authorId: authorOf(d.author),
      badge: d.tag,
      meta: '',
      content: d.question,
      helpful: d.helpful,
      photo: null,
      sortOrder: -Math.floor(createdAt.getTime() / 1000),
      createdAt,
      translations: viOnly(
        viDebate
          ? {
              ...(viDebate.tag && { badge: viDebate.tag }),
              ...(viDebate.question && { content: viDebate.question }),
            }
          : undefined,
      ) as ReviewComment['translations'],
    });
  });
  // Parents are pushed before their replies, so FK order is respected
  for (const c of comments) await em.insert(ReviewComment, c);
  const generatedComments = await seedMissingReviewComments(em);
  await syncReviewRatings(em);

  await em.insert(
    ReviewCategory,
    categories.map((c, i) => ({
      key: c.key,
      label: c.label,
      sortOrder: i,
      translations: viOnly(vi.categories[i]) as ReviewCategory['translations'],
    })),
  );

  await em.insert(
    ReviewFoodie,
    topFoodies.map((f, i) => ({
      authorId: authorOf(f.author),
      bites: f.bites,
      likes: f.likes,
      topBadge: f.topBadge ?? null,
      sortOrder: i,
      translations: viOnly(vi.topFoodies[i]) as ReviewFoodie['translations'],
    })),
  );

  await em.insert(
    QuickTag,
    quickTags.map((name, i) => ({
      name,
      sortOrder: i,
      translations: viOnly(vi.quickTags[i]),
    })),
  );

  return {
    authors: allAuthors.size,
    reviews: reviews.length,
    comments: comments.length + generatedComments,
  };
}

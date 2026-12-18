import { createHash } from 'node:crypto';
import type { EntityManager } from 'typeorm';
import { Review } from '../entity/review.entity';
import { ReviewAuthor } from '../entity/review-author.entity';
import { ReviewComment } from '../entity/review-comment.entity';

type BiFn = {
  en: (dish: string, spot: string) => string;
  vi: (dish: string, spot: string) => string;
};

const OPENINGS: BiFn[] = [
  {
    en: (dish, spot) => `Stopped by ${spot} for the ${dish} this week.`,
    vi: (dish, spot) => `Tuần này vừa ghé ${spot} thử món ${dish}.`,
  },
  {
    en: (dish, spot) => `Finally tried the ${dish} at ${spot} after seeing it everywhere.`,
    vi: (dish, spot) => `Cuối cùng cũng đi ăn thử ${dish} tại ${spot} sau khi thấy khen quá trời.`,
  },
  {
    en: (dish, spot) => `Been coming back to ${spot} mostly for the ${dish}.`,
    vi: (dish, spot) => `Quay lại ${spot} nhiều lần chủ yếu vì món ${dish}.`,
  },
  {
    en: (dish, spot) => `Ordered the ${dish} at ${spot} with a couple of friends.`,
    vi: (dish, spot) => `Đi cùng vài người bạn gọi ${dish} ở ${spot}.`,
  },
  {
    en: (dish) => `First time trying the ${dish} here and it left a great impression.`,
    vi: (dish) => `Lần đầu ăn ${dish} ở quán này mà ấn tượng thật sự.`,
  },
  {
    en: (dish, spot) => `Dropped into ${spot} on a whim and picked the ${dish}.`,
    vi: (dish, spot) => `Tình cờ tạt ngang ${spot} rồi gọi thử ${dish}.`,
  },
  {
    en: (dish, spot) => `My third visit to ${spot} and the ${dish} still hits the spot.`,
    vi: (dish, spot) => `Lần thứ ba ghé ${spot} rồi mà ${dish} vẫn giữ nguyên phong độ.`,
  },
  {
    en: (dish) => `Came hungry and the ${dish} arrived piping hot.`,
    vi: (dish) => `Đang đói bụng mà dĩa ${dish} bưng ra nóng hổi thơm lừng.`,
  },
  {
    en: (dish, spot) => `A neighbor recommended ${spot} for their ${dish}, so I gave it a go.`,
    vi: (dish, spot) => `Được người quen giới thiệu ${dish} ở ${spot} nên ghé ăn thử.`,
  },
  {
    en: (dish, spot) => `Picked up the ${dish} at ${spot} during the rush hour.`,
    vi: (dish, spot) => `Ghé ${spot} ăn ${dish} đúng lúc giờ cao điểm.`,
  },
  {
    en: (dish) => `Honestly wasn't expecting the ${dish} to be this good.`,
    vi: (dish) => `Thật sự không ngờ món ${dish} ở đây lại ngon tới vậy.`,
  },
  {
    en: (dish, spot) => `Weekend outing to ${spot} — naturally had to get the ${dish}.`,
    vi: (dish, spot) => `Cuối tuần rủ nhau qua ${spot}, tất nhiên phải gọi ${dish}.`,
  },
];

const OBSERVATIONS: BiFn[] = [
  {
    en: () => `Seasoning is balanced and well-layered, nothing feels overly salty or heavy.`,
    vi: () => `Nêm nếm rất hài hòa và có chiều sâu, ăn đậm đà mà không hề bị mặn hay ngán.`,
  },
  {
    en: () => `The aroma hits before the plate even lands on the table, and the texture is spot-on.`,
    vi: () => `Mùi thơm dậy lên ngay khi vừa bưng ra, kết cấu món ăn chuẩn không cần chỉnh.`,
  },
  {
    en: () => `Fresh ingredients make a noticeable difference — every bite tastes clean and bright.`,
    vi: () => `Nguyên liệu tươi nên cảm nhận khác hẳn, miếng nào cũng thanh và tròn vị.`,
  },
  {
    en: () => `Generous portion for the price, easily enough to keep you full for hours.`,
    vi: () => `Phần ăn đầy đặn so với mức giá, ăn xong no căng cả buổi.`,
  },
  {
    en: () => `Love the contrast between the rich main element and the crisp herbs on the side.`,
    vi: () => `Thích nhất sự cân bằng giữa phần chính đậm vị và rau ăn kèm giòn tươi.`,
  },
  {
    en: () => `Cooking temperature was dialed in — tender inside with just enough char on the edges.`,
    vi: () => `Canh lửa rất khéo — bên trong mềm mọng còn viền ngoài hơi xém thơm nhẹ.`,
  },
  {
    en: () => `The sauce/broth ties everything together without masking the natural sweetness.`,
    vi: () => `Phần nước chấm/nước dùng kết nối mọi nguyên liệu mà vẫn giữ trọn vị ngọt tự nhiên.`,
  },
  {
    en: () => `Consistency is the real win here; tastes just as good as I remembered from last month.`,
    vi: () => `Điểm cộng lớn nhất là độ ổn định; hương vị ngon y hệt lần mình ăn tháng trước.`,
  },
  {
    en: () => `A touch richer than usual, which actually pairs great with a squeeze of lime and chili.`,
    vi: () => `Vị hơi đậm hơn mặt bằng chung một chút, thêm chút chanh ớt vào là bùng nổ luôn.`,
  },
  {
    en: () => `Simple presentation, zero gimmicks, just honest comfort cooking done right.`,
    vi: () => `Trình bày mộc mạc, không màu mè nhưng làm rất chỉn chu và đúng chất.`,
  },
  {
    en: () => `Flavors build nicely as you eat — definitely save room for the last spoonful.`,
    vi: () => `Càng ăn càng cuốn, vị hậu ngọt thanh nên ăn sạch tới muỗng cuối cùng.`,
  },
  {
    en: () => `Slightly lighter seasoning than expected, though the table condiments fix that right away.`,
    vi: () => `Vị ban đầu hơi thanh nhẹ, ai thích ăn đậm thì nêm thêm gia vị trên bàn là vừa khéo.`,
  },
];

const CLOSINGS: BiFn[] = [
  {
    en: (_dish, spot) => `Try to arrive 20 minutes before peak hours if you want a quiet seat at ${spot}.`,
    vi: (_dish, spot) => `Nên ghé ${spot} sớm hơn giờ cao điểm khoảng 20 phút để ngồi thoải mái hơn.`,
  },
  {
    en: () => `Service was fast and friendly even with a full house. Easily a repeat visit.`,
    vi: () => `Phục vụ nhanh nhẹn và thân thiện dù quán kín bàn. Chắc chắn sẽ quay lại.`,
  },
  {
    en: () => `Worth the short wait outside — just put your name down as soon as you get there.`,
    vi: () => `Đợi một chút rất đáng — tới nơi nhớ gọi món hoặc báo bàn liền nhé.`,
  },
  {
    en: () => `Solid value for the neighborhood, already added it to my saved list.`,
    vi: () => `Giá rất ổn trong khu này, đã bấm lưu lại để lần sau dẫn bạn tới.`,
  },
  {
    en: () => `Pair it with their house iced tea and you're set.`,
    vi: () => `Gọi thêm ly trà đá hoặc nước nhà làm nữa là trọn vẹn bữa ăn.`,
  },
  {
    en: (_dish, spot) => `Parking near ${spot} can be a little tight, so plan a few extra minutes.`,
    vi: (_dish, spot) => `Chỗ gửi xe gần ${spot} hơi hẹp vào giờ đông, mọi người đi dư ra vài phút nhé.`,
  },
  {
    en: () => `Takeaway holds up surprisingly well too, though eating on-site is still best.`,
    vi: () => `Mua mang về cũng giữ vị khá ổn, nhưng ăn nóng tại chỗ vẫn là đỉnh nhất.`,
  },
  {
    en: () => `Would happily recommend this to anyone exploring the area.`,
    vi: () => `Rất đáng thử cho ai đang muốn khám phá ẩm thực quanh khu vực này.`,
  },
  {
    en: () => `Clean space, quick kitchen, and no shortcuts on flavor.`,
    vi: () => `Không gian sạch sẽ, bếp ra món nhanh và không hề làm ẩu.`,
  },
  {
    en: () => `Already planning my next visit to try the rest of the menu.`,
    vi: () => `Đang lên lịch quay lại để thử tiếp các món khác trong thực đơn.`,
  },
];

const REPLY_TEMPLATES: { en: (spot: string) => string; vi: (spot: string) => string }[] = [
  {
    en: (spot) => `Seconding this! Going 30 minutes before the rush at ${spot} makes a huge difference.`,
    vi: (spot) => `Đồng ý luôn! Ghé ${spot} trước giờ cao điểm 30 phút là thoải mái hẳn.`,
  },
  {
    en: () => `Totally agree — the consistency here is what keeps me coming back every month.`,
    vi: () => `Chuẩn luôn — độ ổn định của quán là lý do tháng nào mình cũng ghé lại.`,
  },
  {
    en: (spot) => `Thanks for the tip! Tried ${spot} yesterday after reading this and it did not disappoint.`,
    vi: (spot) => `Cảm ơn gợi ý nha! Hôm qua mình vừa qua ${spot} thử theo review này và không hề thất vọng.`,
  },
  {
    en: () => `Good call on adding lime and chili — really wakes up the whole dish.`,
    vi: () => `Chuẩn bài thêm chanh ớt luôn — dậy mùi và cân vị hẳn lên.`,
  },
  {
    en: () => `Glad it wasn't just me! Portions here really are more generous than most spots nearby.`,
    vi: () => `May quá không phải mình thấy vậy! Phần ăn ở đây đầy đặn hơn hẳn mấy quán quanh đó.`,
  },
  {
    en: (spot) => `Appreciate the heads-up about parking near ${spot}, saved me some circling around.`,
    vi: (spot) => `Cảm ơn bạn nhắc vụ gửi xe quanh ${spot}, đỡ phải chạy vòng vòng tìm chỗ.`,
  },
  {
    en: () => `Went on a weekday afternoon and got seated immediately — definitely the sweet spot.`,
    vi: () => `Mình đi buổi chiều ngày thường vào có bàn liền luôn — khung giờ lý tưởng nhất.`,
  },
  {
    en: () => `Same experience here, service stayed super polite even when every table was full.`,
    vi: () => `Trải nghiệm y hệt, quán đông kín bàn mà nhân viên vẫn rất nhẹ nhàng niềm nở.`,
  },
];

const COMMUNITY_AUTHOR_IDS = [
  'marcus',
  'chloe',
  'derek',
  'sophia',
  'ray',
  'elena-r',
  'maya',
  'david',
  'camille',
  'elena-rostova',
  'marcus-brody',
];

function hashBytes(input: string): Buffer {
  return createHash('sha1').update(input).digest();
}

/** Deterministic Mulberry32 PRNG seeded per review so every comment is reproducible and distinct. */
function makeRng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Ensures every seeded review has its full `commentCount` of bilingual (EN + VI) comments + replies
 * stored as real `review_comment` rows in MySQL (`existing + inserted === review.commentCount`).
 *
 * Idempotent: computes the exact deficit per review (`commentCount - COUNT(*)`) and inserts using
 * deterministic IDs with `orIgnore()`. Timestamps are placed 3–180 days in the past so they never
 * displace the 3 featured debates or newly posted user comments.
 */
export async function seedMissingReviewComments(
  em: EntityManager,
): Promise<number> {
  const [reviews, existingCounts, authorRows] = await Promise.all([
    em.find(Review, {
      select: {
        id: true,
        slug: true,
        dish: true,
        spot: true,
        rating: true,
        authorId: true,
        commentCount: true,
      },
      order: { sortOrder: 'ASC' },
    }),
    em
      .createQueryBuilder(ReviewComment, 'c')
      .select('c.reviewId', 'reviewId')
      .addSelect('COUNT(*)', 'cnt')
      .groupBy('c.reviewId')
      .getRawMany<{ reviewId: string; cnt: string }>(),
    em.find(ReviewAuthor, { select: { id: true } }),
  ]);

  const countByReview = new Map(
    existingCounts.map((r) => [r.reviewId, Number(r.cnt)]),
  );
  const availableIds = new Set(authorRows.map((a) => a.id));
  const pool = COMMUNITY_AUTHOR_IDS.filter((id) => availableIds.has(id));
  if (!pool.length) return 0;

  const needFill = reviews.filter(
    (r) => r.commentCount > (countByReview.get(r.id) ?? 0),
  );
  if (!needFill.length) return 0;

  const now = Date.now();
  const parents: Partial<ReviewComment>[] = [];
  const replies: Partial<ReviewComment>[] = [];

  for (const r of needFill) {
    const existing = countByReview.get(r.id) ?? 0;
    const deficit = r.commentCount - existing;
    if (deficit <= 0) continue;

    const h = hashBytes(r.slug);
    const slugHex = h.subarray(0, 8).toString('hex');
    const rand = makeRng(h.readInt32BE(0));
    const pick = <T>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
    const authorsForReview = pool.filter((id) => id !== r.authorId);
    const authorPool = authorsForReview.length ? authorsForReview : pool;

    const replyCount = deficit >= 3 ? Math.floor(deficit * 0.22) : 0;
    const parentCount = deficit - replyCount;
    // Only a realistic subset of comments carry star ratings (~4–10 per review); the rest are
    // plain tips/comments so new user ratings visibly shift the live average right away.
    const ratedTarget = Math.min(
      parentCount,
      Math.max(4, Math.min(10, Math.round(parentCount * 0.25))),
    );
    const reviewParents: { id: string; createdAt: Date; authorId: string }[] = [];

    for (let k = 0; k < parentCount; k++) {
      const opening = OPENINGS[(Math.floor(rand() * OPENINGS.length) + k) % OPENINGS.length];
      const obs = OBSERVATIONS[(Math.floor(rand() * OBSERVATIONS.length) + k * 3) % OBSERVATIONS.length];
      const closing = CLOSINGS[(Math.floor(rand() * CLOSINGS.length) + k * 5) % CLOSINGS.length];
      const authorId = authorPool[(Math.floor(rand() * authorPool.length) + k) % authorPool.length];
      // Spread chronologically from 3 to 180 days ago (strictly older than the 3 featured debates)
      const daysAgo = 3 + Math.floor((k / Math.max(1, parentCount)) * 170 + rand() * 7);
      const hoursOffset = Math.floor(rand() * 24);
      const createdAt = new Date(
        now - (daysAgo * 24 + hoursOffset) * 3_600_000,
      );
      const isRated = k < ratedTarget;
      const ratingDelta = (rand() - 0.5) * 1.0;
      const rating = isRated
        ? Math.min(5, Math.max(3, Math.round(r.rating + ratingDelta)))
        : null;
      const helpful = Math.floor(rand() * rand() * 28); // skewed: a few high-helpful, many normal
      const id = `scf-${slugHex}-${k + 1}`;

      const enContent = `${opening.en(r.dish, r.spot)} ${obs.en(r.dish, r.spot)} ${closing.en(r.dish, r.spot)}`;
      const viContent = `${opening.vi(r.dish, r.spot)} ${obs.vi(r.dish, r.spot)} ${closing.vi(r.dish, r.spot)}`;

      parents.push({
        id,
        reviewId: r.id,
        parentId: null,
        authorId,
        userId: null,
        badge: null,
        meta: '',
        content: enContent,
        helpful,
        rating,
        photo: null,
        sortOrder: 100 + k,
        createdAt,
        translations: {
          vi: { content: viContent },
        },
      });
      reviewParents.push({ id, createdAt, authorId });
    }

    for (let j = 0; j < replyCount; j++) {
      const parent = reviewParents[j % reviewParents.length];
      const replyTpl = pick(REPLY_TEMPLATES);
      const candidates = authorPool.filter((id) => id !== parent.authorId);
      const replyAuthor = pick(candidates.length ? candidates : authorPool);
      const hoursAfter = 1 + Math.floor(rand() * 14);
      const createdAt = new Date(
        Math.min(now - 48 * 3_600_000, parent.createdAt.getTime() + hoursAfter * 3_600_000),
      );

      replies.push({
        id: `srf-${slugHex}-${j + 1}`,
        reviewId: r.id,
        parentId: parent.id,
        authorId: replyAuthor,
        userId: null,
        badge: null,
        meta: '',
        content: replyTpl.en(r.spot),
        helpful: Math.floor(rand() * 9),
        rating: null,
        photo: null,
        sortOrder: j,
        createdAt,
        translations: {
          vi: { content: replyTpl.vi(r.spot) },
        },
      });
    }
  }

  // Insert in chunks (parents before replies so FK order is satisfied)
  const chunkSize = 250;
  for (const batch of [parents, replies]) {
    for (let i = 0; i < batch.length; i += chunkSize) {
      await em
        .createQueryBuilder()
        .insert()
        .into(ReviewComment)
        .values(batch.slice(i, i + chunkSize))
        .orIgnore()
        .execute();
    }
  }

  return parents.length + replies.length;
}

const MAX_SEEDED_RATED_PER_REVIEW = 10;

/**
 * Keeps `review.rating` aligned with the real average of rated top-level comments in `review_comment`,
 * and trims excess seeded star ratings (`user_id IS NULL`) on already-seeded databases so new real user
 * ratings visibly pull the score up or down immediately. Idempotent; never alters real user ratings.
 */
export async function syncReviewRatings(em: EntityManager): Promise<number> {
  // Trim excess seeded ratings from earlier backfills (only rows with user_id IS NULL and id LIKE 'scf-%')
  const seededRated = await em
    .createQueryBuilder(ReviewComment, 'c')
    .select(['c.id', 'c.reviewId'])
    .where('c.userId IS NULL')
    .andWhere('c.parentId IS NULL')
    .andWhere('c.rating IS NOT NULL')
    .andWhere('c.id LIKE :prefix', { prefix: 'scf-%' })
    .orderBy('c.reviewId', 'ASC')
    .addOrderBy('c.sortOrder', 'ASC')
    .getMany();

  const seenPerReview = new Map<string, number>();
  const toClear: string[] = [];
  for (const row of seededRated) {
    const count = (seenPerReview.get(row.reviewId) ?? 0) + 1;
    seenPerReview.set(row.reviewId, count);
    if (count > MAX_SEEDED_RATED_PER_REVIEW) toClear.push(row.id);
  }
  const chunkSize = 250;
  for (let i = 0; i < toClear.length; i += chunkSize) {
    await em
      .createQueryBuilder()
      .update(ReviewComment)
      .set({ rating: null })
      .where('id IN (:...ids)', { ids: toClear.slice(i, i + chunkSize) })
      .execute();
  }

  // Recompute review.rating = ROUND(AVG(rating), 1) for every review that has rated top-level comments
  const [reviews, aggregates] = await Promise.all([
    em.find(Review, { select: { id: true, rating: true } }),
    em
      .createQueryBuilder(ReviewComment, 'c')
      .select('c.reviewId', 'reviewId')
      .addSelect('AVG(c.rating)', 'avgRating')
      .where('c.parentId IS NULL')
      .andWhere('c.rating IS NOT NULL')
      .groupBy('c.reviewId')
      .getRawMany<{ reviewId: string; avgRating: string }>(),
  ]);

  const avgByReview = new Map(
    aggregates.map((a) => [
      a.reviewId,
      Math.round(Number(a.avgRating) * 10) / 10,
    ]),
  );

  let updated = 0;
  for (const r of reviews) {
    const avg = avgByReview.get(r.id);
    if (avg !== undefined && Math.abs(r.rating - avg) >= 0.05) {
      await em.update(Review, { id: r.id }, { rating: avg });
      updated++;
    }
  }
  return updated;
}

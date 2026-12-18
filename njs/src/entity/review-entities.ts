import { Review } from './review.entity';
import { ReviewDetailEntity } from './review-detail.entity';
import { ReviewTranslation } from './review-translation.entity';
import { ReviewAuthor } from './review-author.entity';
import { ReviewCategory } from './review-category.entity';
import { ReviewComment } from './review-comment.entity';
import { ReviewFoodie } from './review-foodie.entity';
import { QuickTag } from './quick-tag.entity';
import { UserReaction } from './user-reaction.entity';
import { NewsletterSubscriber } from './newsletter-subscriber.entity';
import { Notification } from './notification.entity';
import { PushToken } from './push-token.entity';
import { Spot } from './spot.entity';

/** Entities behind the blog-app front-end (content + user interactions), for TypeOrmModule.forFeature. */
export const REVIEW_ENTITIES = [
  ReviewAuthor,
  Spot,
  Review,
  ReviewDetailEntity,
  ReviewTranslation,
  ReviewComment,
  ReviewCategory,
  ReviewFoodie,
  QuickTag,
  UserReaction,
  NewsletterSubscriber,
  Notification,
  PushToken,
];

// Request bodies of the API, validated by the global ValidationPipe (main.ts).
import { Transform, Type } from 'class-transformer';
import {
  AREAS,
  type Area,
  type MealSlot,
} from '../interface/review.interface';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

/** Only files we stored ourselves: /uploads/<uuid>.<ext> */
const UPLOAD_URL = /^\/uploads\/[0-9a-f-]{36}\.(jpg|png|webp|gif|avif)$/;

export class AuthLoginDto {
  @IsEmail() email: string;
  @IsString() @IsNotEmpty() password: string;
  /** Longer-lived token ("Remember me") */
  @IsOptional() @IsBoolean() remember?: boolean;
}

export class AuthRegisterDto {
  @IsString() @MinLength(2) @MaxLength(50) name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) @MaxLength(100) password: string;
}

/** Google sign-in: the Firebase Auth ID token from the browser (signInWithPopup -> getIdToken). */
export class FirebaseLoginDto {
  @IsString() @IsNotEmpty() @MaxLength(4096) idToken: string;
  @IsOptional() @IsBoolean() remember?: boolean;
}

/** FCM registration token of one browser (+ its UI language for the push text). */
export class PushTokenDto {
  @IsString() @IsNotEmpty() @MaxLength(512) token: string;
  @IsOptional() @IsIn(['en', 'vi']) lang?: string;
}

/** No ids = mark everything read */
export class MarkNotificationsReadDto {
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @IsInt({ each: true })
  ids?: number[];
}

export class ForgotPasswordDto {
  @IsEmail() email: string;
}

export class NewsletterDto {
  @IsEmail() email: string;
  @IsOptional() @IsIn(['en', 'vi']) lang?: string;
}

export class ToggleReactionDto {
  @IsIn(['like', 'save', 'visit', 'follow', 'helpful'])
  kind: 'like' | 'save' | 'visit' | 'follow' | 'helpful';

  @IsString() @IsNotEmpty() @MaxLength(255) target: string;

  /**
   * Wanted state (true = on). Makes the request idempotent: repeated clicks converge on the last one.
   * Omitted = toggle (older clients).
   */
  @IsOptional() @IsBoolean() active?: boolean;
}

const FEED_SORTS = ['trending', 'recent', 'rating', 'closest'] as const;
export type FeedSort = (typeof FEED_SORTS)[number];

/** GET /content/feed query string (all optional). Values arrive as strings: @Type / @Transform convert them. */
export class FeedQueryDto {
  @IsOptional() @IsIn(['en', 'vi']) lang?: string;
  @IsOptional() @IsIn(FEED_SORTS) sort?: FeedSort;
  /** Offset of the first item (the previous page's nextCursor) */
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) cursor?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(24) limit?: number;
  /** Only this spot (case-insensitive); wins over `area` */
  @IsOptional() @IsString() @MaxLength(255) spot?: string;
  @IsOptional()
  @IsIn(AREAS)
  area?: Area;
  @IsOptional()
  @IsIn(['morning', 'noon', 'afternoon', 'evening'])
  slot?: string;
  @IsOptional() @IsString() @MaxLength(30) category?: string;
  /** "true" = rating >= 4.5 */
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  minRating?: boolean;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(4) price?: number;
  @IsOptional() @Type(() => Number) @Min(0) @Max(1000) maxDistance?: number;
  /** Search text: dish, spot, cuisine, neighborhood, tags */
  @IsOptional() @IsString() @MaxLength(100) q?: string;
  /** Leave this review out (the home page shows it as the featured one) */
  @IsOptional() @IsString() @MaxLength(255) exclude?: string;
}

export class CreateCommentDto {
  @IsString() @IsNotEmpty() @MaxLength(5000) content: string;
  @IsOptional() @IsInt() @Min(1) @Max(5) rating?: number;
  /** Reply to this comment */
  @IsOptional() @IsString() @MaxLength(64) parentId?: string;
  /** URL returned by POST /uploads */
  @IsOptional() @Matches(UPLOAD_URL) photo?: string;
}

export class CreateReviewDto {
  /** Cover photo: URL returned by POST /uploads */
  @IsOptional() @Matches(UPLOAD_URL) image?: string;
  /** Extra gallery photos: URLs returned by POST /uploads */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @Matches(UPLOAD_URL, { each: true })
  gallery?: string[];

  @IsString() @IsNotEmpty() @MaxLength(255) dish: string;
  /** Spot name; a name no spot has yet creates an unverified spot for the admins to check */
  @IsString() @IsNotEmpty() @MaxLength(255) spot: string;
  /** Picked from the spot suggestions: wins over the typed name */
  @IsOptional() @IsString() @MaxLength(255) spotSlug?: string;
  @IsInt() @Min(1) @Max(5) rating: number;
  @IsString() @IsNotEmpty() @MaxLength(5000) notes: string;
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(50, { each: true })
  tags?: string[];

  /** Meal time slots when this dish is served (morning / noon / afternoon / evening) */
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(4)
  @IsIn(['morning', 'noon', 'afternoon', 'evening'], { each: true })
  slots?: MealSlot[];

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(5)
  scoreTaste?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(5)
  scoreValue?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(5)
  scoreVibe?: number;
}

/** Spot cover: a file we stored (/uploads/...), a bundled /img/... file, or an Unsplash photo (next/image allows these). */
const SPOT_IMAGE =
  /^(\/uploads\/[0-9a-f-]{36}\.(jpg|png|webp|gif|avif)|\/img\/[\w.-]+|https:\/\/images\.unsplash\.com\/\S+)$/;

/** Empty strings from the admin form mean "clear this field". */
const emptyToNull = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? null : value;

/** POST /spots (admin). PATCH /spots/:slug takes the same fields, all optional (UpdateSpotDto). */
export class CreateSpotDto {
  @IsString() @IsNotEmpty() @MaxLength(255) name: string;
  @IsOptional() @IsString() @MaxLength(500) address?: string;
  @IsIn(AREAS) area: Area;
  @IsOptional() @Transform(emptyToNull) @IsString() @MaxLength(255) cuisine?:
    string | null;
  @IsOptional() @Transform(emptyToNull) @IsInt() @Min(1) @Max(4) price?:
    number | null;
  @IsOptional() @Transform(emptyToNull) @IsString() @MaxLength(50) phone?:
    string | null;
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(14)
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  hours?: string[];
  @IsOptional() @Transform(emptyToNull) @Matches(SPOT_IMAGE) image?:
    string | null;
  @IsOptional()
  @Transform(emptyToNull)
  @IsString()
  @MaxLength(5000)
  description?: string | null;
  @IsOptional() @IsBoolean() verified?: boolean;
}

export class UpdateSpotDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(255) name?: string;
  @IsOptional() @IsString() @MaxLength(500) address?: string;
  @IsOptional() @IsIn(AREAS) area?: Area;
  @IsOptional() @Transform(emptyToNull) @IsString() @MaxLength(255) cuisine?:
    string | null;
  @IsOptional() @Transform(emptyToNull) @IsInt() @Min(1) @Max(4) price?:
    number | null;
  @IsOptional() @Transform(emptyToNull) @IsString() @MaxLength(50) phone?:
    string | null;
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(14)
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  hours?: string[];
  @IsOptional() @Transform(emptyToNull) @Matches(SPOT_IMAGE) image?:
    string | null;
  @IsOptional()
  @Transform(emptyToNull)
  @IsString()
  @MaxLength(5000)
  description?: string | null;
  @IsOptional() @IsBoolean() verified?: boolean;
}

/** DELETE /spots/:slug?moveTo=other-slug -> its reviews move to that spot first (merging a duplicate). */
export class DeleteSpotQueryDto {
  @IsOptional() @IsString() @MaxLength(255) moveTo?: string;
}

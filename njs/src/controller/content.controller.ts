import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  CreateCommentDto,
  CreateReviewDto,
  FeedQueryDto,
} from '../DTO/request.dto';
import {
  CurrentUser,
  JwtAuthGuard,
  type SessionUser,
} from '../guards/jwt-auth.guard';
import { ContentService } from '../services/content.service';
import { WriteLimit } from '../config/rate-limit';
import { LOCALES, type Locale } from '../interface/review.interface';

/** `?lang=en|vi`, defaults to English. */
function parseLang(lang?: string): Locale {
  if (!lang) return 'en';
  if ((LOCALES as string[]).includes(lang)) return lang as Locale;
  throw new BadRequestException(`lang must be one of: ${LOCALES.join(', ')}`);
}

// Content for the blog-app front-end (Tastewave reviews, stored in the review_* tables).
//   GET /api/v1/content?lang=vi              -> everything for one locale (ContentBundle)
//   GET /api/v1/content/reviews?lang=vi      -> all reviews
//   GET /api/v1/content/feed?lang&sort&cursor&limit&spot&area&slot&category&minRating&price&maxDistance&q&exclude
//                                            -> { items, nextCursor, total }  (filtered + sorted, one page)
//   GET /api/v1/content/reviews/slugs        -> every review slug (same for all locales)
//   GET /api/v1/content/reviews/:slug?lang=  -> one review (404 if unknown)
//   GET /api/v1/content/categories|foodies|debates|quick-tags|neighborhoods?lang=
//   POST /api/v1/content/reviews                (Bearer) { dish, spot, spotSlug?, rating, notes, tags? } -> { slug }  (links / creates the spot)
//   POST /api/v1/content/reviews/:slug/comments (Bearer) { content, rating?, parentId? }      -> { id, createdAt }
@Controller('content')
export class ContentController {
  constructor(private readonly service: ContentService) {}

  @Get()
  getContent(@Query('lang') lang?: string) {
    return this.service.getContent(parseLang(lang));
  }

  @Get('feed')
  getFeed(@Query() query: FeedQueryDto) {
    return this.service.getFeed(parseLang(query.lang), query);
  }

  @Get('reviews')
  getReviews(@Query('lang') lang?: string) {
    return this.service.getReviews(parseLang(lang));
  }

  // Declared before :slug so "slugs" isn't read as a review slug
  @Get('reviews/slugs')
  getSlugs() {
    return this.service.getSlugs();
  }

  @Get('reviews/:slug/comments')
  getReviewComments(
    @Param('slug') slug: string,
    @Query('lang') lang?: string,
  ) {
    return this.service.getReviewComments(parseLang(lang), slug);
  }

  @Get('reviews/:slug')
  getReview(@Param('slug') slug: string, @Query('lang') lang?: string) {
    return this.service.getReview(parseLang(lang), slug);
  }

  @Get('categories')
  async getCategories(@Query('lang') lang?: string) {
    return (await this.service.getContent(parseLang(lang))).categories;
  }

  @Get('foodies')
  async getTopFoodies(@Query('lang') lang?: string) {
    return (await this.service.getContent(parseLang(lang))).topFoodies;
  }

  @Get('debates')
  async getDebates(@Query('lang') lang?: string) {
    return (await this.service.getContent(parseLang(lang))).debates;
  }

  @Get('quick-tags')
  async getQuickTags(@Query('lang') lang?: string) {
    return (await this.service.getContent(parseLang(lang))).quickTags;
  }

  @Get('neighborhoods')
  async getNeighborhoods(@Query('lang') lang?: string) {
    return (await this.service.getContent(parseLang(lang))).neighborhoods;
  }

  @Post('reviews')
  @UseGuards(JwtAuthGuard)
  @WriteLimit()
  createReview(@CurrentUser() user: SessionUser, @Body() dto: CreateReviewDto) {
    return this.service.createReview(user.id, dto);
  }

  @Post('reviews/:slug/comments')
  @UseGuards(JwtAuthGuard)
  @WriteLimit()
  addComment(
    @CurrentUser() user: SessionUser,
    @Param('slug') slug: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.service.addComment(user.id, slug, dto);
  }
}

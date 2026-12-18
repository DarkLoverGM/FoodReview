import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Spot } from '../entity/spot.entity';
import { Review } from '../entity/review.entity';
import type {
  PriceLevel,
  Spot as SpotDto,
} from '../interface/review.interface';
import type { CreateSpotDto, UpdateSpotDto } from '../DTO/request.dto';
import { ContentService } from './content.service';
import { freeSlug, toSpotDtos } from './spot.helpers';

// Admin CRUD for spots (/api/v1/spots). Every write expires the content cache, since the bundle
// carries the spots and the reviews show their spot's name.
@Injectable()
export class SpotService {
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    @InjectRepository(Spot) private readonly spots: Repository<Spot>,
    @InjectRepository(Review) private readonly reviews: Repository<Review>,
    private readonly content: ContentService,
  ) {}

  /** Every spot with its stats (admin list: includes unverified spots and spots without reviews). */
  async list(): Promise<SpotDto[]> {
    const [spots, reviews] = await Promise.all([
      this.spots.find(),
      this.reviews.find({
        select: { spotId: true, rating: true, image: true, recency: true },
      }),
    ]);
    return toSpotDtos(spots, reviews);
  }

  async get(slug: string): Promise<SpotDto> {
    const spot = await this.find(slug);
    const reviews = await this.reviews.find({
      select: { spotId: true, rating: true, image: true, recency: true },
      where: { spotId: spot.id },
    });
    return toSpotDtos([spot], reviews)[0];
  }

  async create(dto: CreateSpotDto): Promise<SpotDto> {
    const name = dto.name.trim();
    await this.assertNameFree(name);
    const spot = await this.dataSource.transaction(async (em) =>
      em.save(
        em.create(Spot, {
          ...this.fields(dto),
          name,
          area: dto.area,
          address: dto.address?.trim() ?? '',
          verified: dto.verified ?? true, // created by an admin = checked
          slug: await freeSlug(em, name),
        }),
      ),
    );
    this.content.invalidate();
    return this.get(spot.slug);
  }

  /** A new name also gives the spot a new slug; linked reviews follow the new name and area. */
  async update(slug: string, dto: UpdateSpotDto): Promise<SpotDto> {
    const spot = await this.find(slug);
    const name = dto.name?.trim();
    const renamed = !!name && name !== spot.name;
    if (renamed) await this.assertNameFree(name, spot.id);

    const saved = await this.dataSource.transaction(async (em) => {
      Object.assign(spot, this.fields(dto));
      if (dto.address !== undefined) spot.address = dto.address.trim();
      if (dto.area) spot.area = dto.area;
      if (renamed) {
        spot.name = name;
        spot.slug = await freeSlug(em, name, spot.id);
      }
      await em.save(spot);
      await em.update(
        Review,
        { spotId: spot.id },
        {
          spot: spot.name,
          area: spot.area,
          ...(spot.address && { neighborhood: spot.address }),
          ...(spot.cuisine && { cuisine: spot.cuisine }),
          ...(spot.price != null && { price: spot.price }),
        },
      );
      return spot;
    });
    this.content.invalidate();
    return this.get(saved.slug);
  }

  /**
   * Deletes a spot. One that still has reviews is refused (409) unless `moveTo` names another spot:
   * its reviews move there first (merging a duplicate, e.g. a misspelled name typed by a user).
   */
  async remove(slug: string, moveTo?: string) {
    const spot = await this.find(slug);
    const count = await this.reviews.countBy({ spotId: spot.id });
    let target: Spot | null = null;
    if (count && !moveTo)
      throw new ConflictException(
        `This spot still has ${count} review(s): pick a spot to move them to`,
      );
    if (count && moveTo) {
      target = await this.find(moveTo);
      if (target.id === spot.id)
        throw new ConflictException('Cannot move reviews to the same spot');
    }
    await this.dataSource.transaction(async (em) => {
      if (target)
        await em.update(
          Review,
          { spotId: spot.id },
          {
            spotId: target.id,
            spot: target.name,
            area: target.area,
            ...(target.address && { neighborhood: target.address }),
            ...(target.cuisine && { cuisine: target.cuisine }),
            ...(target.price != null && { price: target.price }),
          },
        );
      await em.delete(Spot, { id: spot.id });
    });
    this.content.invalidate();
    return { deleted: slug, moved: target ? count : 0 };
  }

  private async find(slug: string) {
    const spot = await this.spots.findOneBy({ slug });
    if (!spot) throw new NotFoundException('Spot not found');
    return spot;
  }

  /** Same name (ignoring case and accents, like the DB collation) = same spot. */
  private async assertNameFree(name: string, exceptId?: string) {
    const other = await this.spots.findOneBy({ name });
    if (other && other.id !== exceptId)
      throw new ConflictException(
        `A spot named "${other.name}" already exists`,
      );
  }

  /** Optional columns shared by create / update; `null` clears, `undefined` keeps. */
  private fields(dto: CreateSpotDto | UpdateSpotDto): Partial<Spot> {
    const out: Partial<Spot> = {};
    if (dto.cuisine !== undefined) out.cuisine = dto.cuisine?.trim() || null;
    if (dto.price !== undefined)
      out.price = (dto.price ?? null) as PriceLevel | null;
    if (dto.phone !== undefined) out.phone = dto.phone?.trim() || null;
    if (dto.hours !== undefined) {
      const hours = dto.hours.map((h) => h.trim()).filter(Boolean);
      out.hours = hours.length ? hours : null;
    }
    if (dto.image !== undefined) out.image = dto.image ?? null;
    if (dto.description !== undefined)
      out.description = dto.description?.trim() || null;
    if (dto.verified !== undefined) out.verified = dto.verified;
    return out;
  }
}

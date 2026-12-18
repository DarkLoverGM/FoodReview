import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  CreateSpotDto,
  DeleteSpotQueryDto,
  UpdateSpotDto,
} from '../DTO/request.dto';
import { AdminGuard } from '../guards/admin.guard';
import { AdminLimit } from '../config/rate-limit';
import { SpotService } from '../services/spot.service';

// Restaurants / stalls. Public pages read them from the content bundle (GET /content -> spots);
// these routes are for the admin page.
//   GET    /api/v1/spots                    -> every spot with reviewCount + rating (incl. unverified)
//   GET    /api/v1/spots/:slug              -> one spot (404 if unknown)
//   POST   /api/v1/spots          (admin)   { name, area, address?, cuisine?, price?, phone?, hours?, image?, description?, verified? }
//                                           -> the spot (409 if the name exists)
//   PATCH  /api/v1/spots/:slug    (admin)   same fields, all optional -> the spot (slug changes with the name)
//   DELETE /api/v1/spots/:slug?moveTo=x (admin) -> { deleted, moved }  (409 if it has reviews and no moveTo)
@Controller('spots')
export class SpotController {
  constructor(private readonly service: SpotService) {}

  @Get()
  list() {
    return this.service.list();
  }

  @Get(':slug')
  get(@Param('slug') slug: string) {
    return this.service.get(slug);
  }

  @Post()
  @UseGuards(AdminGuard)
  @AdminLimit()
  create(@Body() dto: CreateSpotDto) {
    return this.service.create(dto);
  }

  @Patch(':slug')
  @UseGuards(AdminGuard)
  @AdminLimit()
  update(@Param('slug') slug: string, @Body() dto: UpdateSpotDto) {
    return this.service.update(slug, dto);
  }

  @Delete(':slug')
  @UseGuards(AdminGuard)
  @AdminLimit()
  remove(@Param('slug') slug: string, @Query() query: DeleteSpotQueryDto) {
    return this.service.remove(slug, query.moveTo);
  }
}

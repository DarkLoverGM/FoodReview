import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { InteractionService } from '../services/interaction.service';
import { NewsletterDto } from '../DTO/request.dto';
import { AuthLimit } from '../config/rate-limit';

//   POST /api/v1/newsletter { email, lang? } -> { success: true }
@Controller('newsletter')
export class NewsletterController {
  constructor(private readonly interactions: InteractionService) {}

  @Post()
  @HttpCode(200)
  @AuthLimit() // anonymous email form: same limit as sign-up
  subscribe(@Body() dto: NewsletterDto) {
    return this.interactions.subscribe(dto.email, dto.lang);
  }
}

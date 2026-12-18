import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppThrottlerGuard, THROTTLERS } from '../config/rate-limit';
import { RealtimeGateway } from '../gateway/realtime.gateway';
import { databaseConfig } from '../config/databaseConfig';

import { User } from '../entity/user.entity';
import { REVIEW_ENTITIES } from '../entity/review-entities';

import { AuthController } from '../controller/auth.controller';
import { ContentController } from '../controller/content.controller';
import { NewsletterController } from '../controller/newsletter.controller';
import { UploadController } from '../controller/upload.controller';
import { SpotController } from '../controller/spot.controller';

import { AuthService } from '../services/auth.service';
import { ContentService } from '../services/content.service';
import { InteractionService } from '../services/interaction.service';
import { FirebaseService } from '../services/firebase.service';
import { NotificationService } from '../services/notification.service';
import { SpotService } from '../services/spot.service';
import { AdminGuard } from '../guards/admin.guard';

@Module({
  imports: [
    TypeOrmModule.forRoot(databaseConfig),
    // Makes @InjectRepository(X) work for each of these entities
    TypeOrmModule.forFeature([User, ...REVIEW_ENTITIES]),
    // In-memory counters (one API process). Several instances -> plug a shared (Redis) storage here.
    ThrottlerModule.forRoot({ throttlers: THROTTLERS }),
  ],
  controllers: [
    AuthController,
    ContentController,
    NewsletterController,
    UploadController,
    SpotController,
  ],
  providers: [
    AuthService,
    ContentService,
    InteractionService,
    FirebaseService,
    NotificationService,
    SpotService,
    AdminGuard,
    RealtimeGateway,
    // Rate limit on every HTTP route (per-route overrides: @AuthLimit(), @WriteLimit(), ...)
    { provide: APP_GUARD, useClass: AppThrottlerGuard },
  ],
})
export class AppModule {}

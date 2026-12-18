import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { InteractionService } from '../services/interaction.service';
import { NotificationService } from '../services/notification.service';
import {
  AuthLoginDto,
  AuthRegisterDto,
  FirebaseLoginDto,
  ForgotPasswordDto,
  MarkNotificationsReadDto,
  PushTokenDto,
  ToggleReactionDto,
} from '../DTO/request.dto';
import { AuthLimit, ResetLimit } from '../config/rate-limit';
import {
  CurrentUser,
  JwtAuthGuard,
  type SessionUser,
} from '../guards/jwt-auth.guard';

// Accounts and per-user state for the blog-app.
//   POST /api/v1/auth/register        { name, email, password }     -> { token, expiresIn, user }  (409 email taken)
//   POST /api/v1/auth/login           { email, password, remember } -> { token, expiresIn, user }  (401 wrong credentials)
//   POST /api/v1/auth/forgot-password { email }                     -> { success: true }
//   GET  /api/v1/auth/me              (Bearer)                      -> { user, state: { liked, saved, visited, following, helpful } }
//   POST /api/v1/auth/me/reactions    (Bearer) { kind, target, active? } -> { active }  (sets it; toggles without `active`)
//   POST /api/v1/auth/firebase        { idToken, remember }         -> { token, expiresIn, user }  (Google via Firebase)
//   GET  /api/v1/auth/socket-token    (Bearer)                      -> { token, expiresIn }  (Socket.IO handshake)
//   GET  /api/v1/auth/me/notifications           (Bearer)           -> { items, unread }
//   POST /api/v1/auth/me/notifications/read      (Bearer) { ids? }  -> { unread }
//   POST /api/v1/auth/me/push-tokens             (Bearer) { token, lang } -> { success }  (FCM)
//   DELETE /api/v1/auth/me/push-tokens           (Bearer) { token } -> { success }
// Rate limits: see config/rate-limit.ts (429 Too Many Requests).
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly interactions: InteractionService,
    private readonly notifications: NotificationService,
  ) {}

  @Post('register')
  @AuthLimit()
  register(@Body() dto: AuthRegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  @HttpCode(200)
  @AuthLimit()
  login(@Body() dto: AuthLoginDto) {
    return this.auth.login(dto);
  }

  @Post('firebase')
  @HttpCode(200)
  @AuthLimit()
  firebaseLogin(@Body() dto: FirebaseLoginDto) {
    return this.auth.firebaseLogin(dto);
  }

  @Post('forgot-password')
  @HttpCode(200)
  @ResetLimit()
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.auth.forgotPassword(dto.email);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: SessionUser) {
    return this.auth.me(user);
  }

  @Post('me/reactions')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  toggle(@CurrentUser() user: SessionUser, @Body() dto: ToggleReactionDto) {
    return this.interactions.toggle(user.id, dto.kind, dto.target, dto.active);
  }

  @Get('socket-token')
  @UseGuards(JwtAuthGuard)
  socketToken(@CurrentUser() user: SessionUser) {
    return this.auth.socketToken(user);
  }

  @Get('me/notifications')
  @UseGuards(JwtAuthGuard)
  listNotifications(@CurrentUser() user: SessionUser) {
    return this.notifications.list(user.id);
  }

  @Post('me/notifications/read')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  markRead(
    @CurrentUser() user: SessionUser,
    @Body() dto: MarkNotificationsReadDto,
  ) {
    return this.notifications.markRead(user.id, dto.ids);
  }

  @Post('me/push-tokens')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  registerPushToken(
    @CurrentUser() user: SessionUser,
    @Body() dto: PushTokenDto,
  ) {
    return this.notifications.registerToken(
      user.id,
      dto.token,
      dto.lang ?? 'en',
    );
  }

  @Delete('me/push-tokens')
  @UseGuards(JwtAuthGuard)
  unregisterPushToken(
    @CurrentUser() user: SessionUser,
    @Body() dto: PushTokenDto,
  ) {
    return this.notifications.unregisterToken(user.id, dto.token);
  }
}

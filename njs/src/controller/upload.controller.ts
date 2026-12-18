import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { UploadLimit } from '../config/rate-limit';

/** Where uploaded photos are written; served at /uploads/<file> (see main.ts). */
export const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';
mkdirSync(UPLOAD_DIR, { recursive: true });

const EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

//   POST /api/v1/uploads (Bearer, multipart field "file", image ≤ 5 MB) -> { url: "/uploads/<id>.jpg" }
@Controller('uploads')
export class UploadController {
  @Post()
  @UseGuards(JwtAuthGuard)
  @UploadLimit()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) =>
        EXT[file.mimetype]
          ? cb(null, true)
          : cb(
              new BadRequestException(
                'Only JPEG, PNG, WebP, GIF or AVIF images',
              ),
              false,
            ),
      storage: diskStorage({
        destination: UPLOAD_DIR,
        filename: (_req, file, cb) =>
          cb(null, `${randomUUID()}${EXT[file.mimetype]}`),
      }),
    }),
  )
  upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Missing file');
    return { url: `/uploads/${file.filename}` };
  }
}

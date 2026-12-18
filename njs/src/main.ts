// Must be the first import: loads .env BEFORE databaseConfig / services read process.env
import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { UPLOAD_DIR } from './controller/upload.controller';
import { AppModule } from './modules/app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Uploaded photos (POST /api/v1/uploads) are public files under /uploads
  app.useStaticAssets(UPLOAD_DIR, { prefix: '/uploads/', maxAge: '30d' });
  app.setGlobalPrefix('api/v1');
  app.enableCors();
  // Runs the class-validator rules in the DTOs; strips unknown fields from the body
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`🚀 Ứng dụng đang chạy tại: http://localhost:${port}/api/v1`);
}
void bootstrap();

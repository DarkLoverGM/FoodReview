// Needs the database from .env (seeded content). Run: npm run test:e2e
import 'dotenv/config';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/modules/app.module';

describe('Content API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /content?lang=vi returns the localized bundle', async () => {
    const res = await request(app.getHttpServer())
      .get('/content?lang=vi')
      .expect(200);
    expect(res.body.lang).toBe('vi');
    expect(res.body.reviews.length).toBeGreaterThan(0);
  });

  it('GET /content?lang=fr is rejected', () =>
    request(app.getHttpServer()).get('/content?lang=fr').expect(400));

  it('GET /content/reviews/:slug 404s for unknown slugs', () =>
    request(app.getHttpServer())
      .get('/content/reviews/does-not-exist')
      .expect(404));

  it('GET /auth/me requires a token', () =>
    request(app.getHttpServer()).get('/auth/me').expect(401));
});

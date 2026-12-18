import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'BLOG',
  // utf8mb4: full Unicode (Vietnamese, Japanese, emoji)
  charset: 'utf8mb4_unicode_ci',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  // DB_SYNC=true in .env -> TypeORM creates/updates tables from the entities (dev only!)
  synchronize: process.env.DB_SYNC === 'true',
};

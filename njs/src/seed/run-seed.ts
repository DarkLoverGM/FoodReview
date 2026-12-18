// `npm run seed`: (re)loads the review content into the database from src/data.
// Creates/updates the tables first (TypeORM synchronize), then wipes and refills the review_* tables.
import 'dotenv/config';
import { DataSource, type DataSourceOptions } from 'typeorm';
import { databaseConfig } from '../config/databaseConfig';
import { seedContent } from './content.seed';

async function main() {
  const ds = new DataSource({
    ...(databaseConfig as DataSourceOptions),
    synchronize: true,
  });
  await ds.initialize();
  try {
    const counts = await ds.transaction((em) => seedContent(em));
    console.log('Seeded review content:', counts);
  } finally {
    await ds.destroy();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

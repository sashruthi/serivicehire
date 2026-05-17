import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from './index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

migrate(db, { migrationsFolder: path.resolve(__dirname, '../../drizzle') });
console.log('Migrations applied successfully.');

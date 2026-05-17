import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import app from './app.js';
import { env } from './config/env.js';
import { db } from './db/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationsFolder = path.resolve(__dirname, '../drizzle');

if (fs.existsSync(migrationsFolder)) {
  migrate(db, { migrationsFolder });
}

app.listen(env.port, () => {
  console.log(`Smart Leads API listening on http://localhost:${env.port}`);
});

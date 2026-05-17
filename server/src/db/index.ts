import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import fs from 'fs';
import path from 'path';
import { env } from '../config/env.js';
import * as schema from './schema.js';

const rootDir = path.resolve(process.cwd(), '..');
const baseDir = fs.existsSync(path.join(rootDir, 'package.json')) ? rootDir : process.cwd();
const dbPath = path.isAbsolute(env.databaseUrl)
  ? env.databaseUrl
  : path.resolve(baseDir, env.databaseUrl);

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });

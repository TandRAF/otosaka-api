import { existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { config } from "../config.js";

mkdirSync(dirname(config.DB_FILE_NAME), { recursive: true });

export const sqlite = new Database(config.DB_FILE_NAME);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

export const db = drizzle({ client: sqlite });

const migrationsFolder = "./drizzle";

if (existsSync(`${migrationsFolder}/meta/_journal.json`)) {
  migrate(db, { migrationsFolder });
} else {
  console.warn("No migrations found, skipping. Run `npm run db:generate` after creating a schema.");
}
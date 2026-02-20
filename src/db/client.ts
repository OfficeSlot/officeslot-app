import { mkdirSync } from "fs";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { dirname, join } from "path";
import * as schema from "./schema";

// data/ is gitignored, so a fresh checkout and the Vercel build have to create it.
const dbPath = join(process.cwd(), "data", "officeslot.db");
mkdirSync(dirname(dbPath), { recursive: true });
const sqlite = new Database(dbPath, { timeout: 15000 });
sqlite.pragma("busy_timeout = 15000");
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite, { schema });

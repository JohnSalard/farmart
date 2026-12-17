import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { ensureDatabase } from "./schema";

/**
 * The SQLite database behind `/api/v1`. It uses Node's built-in `node:sqlite` driver (synchronous, no native
 * build step). The file lives at `FARMART_DB` or `data/farmart.db`, and is created and migrated the first time it
 * is opened, with the schema and store settings only. The starter catalog comes from the top-level `seed/` folder
 * (`npm run db:seed`). `npm run db:reset` deletes the file so the next request creates an empty one.
 *
 * Opened lazily on the first query (`next build` opens it too, to prerender the cached header categories).
 * Cached on `globalThis` so dev-server reloads reuse one handle.
 */
const globalForDb = globalThis as typeof globalThis & { farmartDb?: DatabaseSync };

export function db(): DatabaseSync {
  if (globalForDb.farmartDb) return globalForDb.farmartDb;
  const file = process.env.FARMART_DB ?? path.join(process.cwd(), "data", "farmart.db");
  if (file !== ":memory:") mkdirSync(path.dirname(file), { recursive: true });
  const conn = new DatabaseSync(file);
  // busy_timeout first, so concurrent openers wait for each other's locks instead of failing.
  conn.exec("PRAGMA busy_timeout = 10000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  ensureDatabase(conn);
  globalForDb.farmartDb = conn;
  return conn;
}

// Seeds the development database with the starter catalog (seed/, next to app/) and reports its state.
//   npm run db:seed              create + seed data/farmart.db if it is missing, empty or on an old schema; keep it otherwise
//   npm run db:seed -- --reset   delete the file first and seed from scratch (drops form-created products, carts, wishlists)
//   npm run db:seed -- --check   read-only: exit 1 if the file is missing, on another schema version, or lacks seed rows
// FARMART_DB overrides the path, as it does for the app. The schema is `ensureDatabase` from
// app/_lib/db/schema.ts, the same code the server runs on first open; the rows are `seedDatabase` from `seed/seed.ts`.
// The app seeds nothing itself, so a file the app created is empty until this runs.
// A fresh in-memory seed is the reference the file is compared against.
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (err) {
      if (specifier.startsWith(".") && !/\.[cm]?[jt]sx?$/.test(specifier)) return next(`${specifier}.ts`, context);
      throw err;
    }
  },
});

const { ensureDatabase, SCHEMA_VERSION, SCHEMA_DOCS } = await import("../app/_lib/db/schema.ts");
const { seedDatabase } = await import("../seed/seed.ts");

const args = new Set(process.argv.slice(2));
const unknown = [...args].filter((a) => !["--reset", "--check"].includes(a));
if (unknown.length || (args.has("--reset") && args.has("--check"))) {
  console.error(`Usage: npm run db:seed [-- --reset | -- --check]${unknown.length ? `\nUnknown option: ${unknown.join(" ")}` : ""}`);
  process.exit(2);
}
const reset = args.has("--reset");
const check = args.has("--check");

const file = process.env.FARMART_DB ?? path.join(process.cwd(), "data", "farmart.db");
if (file === ":memory:") {
  console.error("FARMART_DB=:memory: has nothing to seed on disk; point it at a file.");
  process.exit(2);
}
const inside = path.relative(process.cwd(), file);
const rel = inside && !inside.startsWith("..") ? inside : path.resolve(file);

const SEED_TABLES = Object.entries(SCHEMA_DOCS).filter(([, d]) => d.group !== "Guest session" && d.group !== "Marketing").map(([t]) => t);
const SESSION_TABLES = Object.keys(SCHEMA_DOCS).filter((t) => !SEED_TABLES.includes(t));

const count = (conn, table) => conn.prepare(`SELECT count(*) AS n FROM ${table}`).get().n;
const version = (conn) => conn.prepare("PRAGMA user_version").get().user_version;
// Compares the catalog columns only: ids, positions and created_at differ between any two seeds.
const IGNORED = new Set(["id", "position", "created_at"]);
const productRows = (conn) =>
  new Map(conn.prepare("SELECT * FROM products").all().map((row) => [row.slug, JSON.stringify(Object.entries(row).filter(([k]) => !IGNORED.has(k)))]));

// The reference: what a brand-new database holds right after seeding.
const fresh = new DatabaseSync(":memory:");
fresh.exec("PRAGMA foreign_keys = ON;");
ensureDatabase(fresh);
seedDatabase(fresh);

if (reset) {
  for (const suffix of ["", "-wal", "-shm"]) rmSync(file + suffix, { force: true });
  console.log(`Deleted ${rel}.`);
}

const existed = existsSync(file);
if (check && !existed) {
  console.error(`✗ ${rel} does not exist. Run \`npm run db:seed\`.`);
  process.exit(1);
}

let conn;
if (check) {
  conn = new DatabaseSync(file, { readOnly: true });
} else {
  mkdirSync(path.dirname(file), { recursive: true });
  conn = new DatabaseSync(file);
  // Same pragmas as app/_lib/db/client.ts, so a running dev server and this script share the file safely.
  conn.exec("PRAGMA busy_timeout = 10000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
}

const before = version(conn);
const problems = [];
let seeded = false;
if (check) {
  if (before !== SCHEMA_VERSION) problems.push(`schema version is ${before}, the app expects ${SCHEMA_VERSION} (it would rebuild the file on first open)`);
} else {
  ensureDatabase(conn);
  seeded = seedDatabase(conn);
}

const rebuilt = !check && existed && before !== SCHEMA_VERSION && before !== 0;
const action = check ? "Checked" : !existed || reset ? "Created and seeded" : rebuilt ? `Rebuilt (schema ${before} → ${SCHEMA_VERSION}) and seeded` : seeded ? "Seeded the empty" : "Kept existing";
console.log(`${action} ${rel} (schema version ${check ? before : version(conn)})\n`);

if (problems.length === 0) {
  const pad = Math.max(...Object.keys(SCHEMA_DOCS).map((t) => t.length));
  console.log("Seed data (seed/)                           rows  seed");
  for (const t of SEED_TABLES) {
    const have = count(conn, t);
    const want = count(fresh, t);
    const mark = have === want ? " " : have > want ? "+" : "!";
    if (have < want) problems.push(`${t} has ${have} rows, the seed has ${want}`);
    console.log(`  ${mark} ${t.padEnd(pad)}${" ".repeat(32 - pad)}${String(have).padStart(6)}  ${String(want).padStart(4)}`);
  }

  const seeded = productRows(fresh);
  const current = productRows(conn);
  const added = [...current.keys()].filter((s) => !seeded.has(s));
  const missing = [...seeded.keys()].filter((s) => !current.has(s));
  const edited = [...current.keys()].filter((s) => seeded.has(s) && seeded.get(s) !== current.get(s));
  if (added.length || missing.length || edited.length) {
    console.log("\nProducts that differ from the seed (made or changed through the form or API):");
    if (added.length) console.log(`  + added   ${added.join(", ")}`);
    if (edited.length) console.log(`  ~ edited  ${edited.join(", ")}`);
    if (missing.length) console.log(`  - missing ${missing.join(", ")} (renamed, or removed by hand)`);
  }

  console.log("\nGuest-session data (made by browsing, never seeded)");
  for (const t of SESSION_TABLES) console.log(`    ${t.padEnd(pad)}${" ".repeat(32 - pad)}${String(count(conn, t)).padStart(6)}`);
}

conn.close();
fresh.close();

if (problems.length) {
  console.error(`\n✗ ${problems.join("\n✗ ")}\nRun \`npm run db:seed -- --reset\` to start over from the seed.`);
  process.exit(1);
}
console.log(
  check
    ? "\n✓ The database matches the app's schema and holds every seed row."
    : `\n✓ Ready. Start the app with \`npm run dev\`${reset ? " (restart it if it was running: it still holds the deleted file open)" : ""}.`,
);

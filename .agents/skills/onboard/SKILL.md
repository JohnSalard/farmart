---
name: onboard
description: Set up the Farmart Grocery project from scratch (fresh clone, new machine, or coming back after a break) and get it running with its starter data. Checks Node, installs dependencies, generates route types, seeds the SQLite database from the top-level seed/ folder (seed/catalog.json), verifies with type-check/lint/tests, starts the app and smoke-tests it. Use when asked to set up, onboard, bootstrap, install, "get the project running", or when the app won't start, tsc can't find PageProps, or pages show no data.
user-invocable: true
argument-hint: "[verify | quick]"
---

# Onboard: from a clone to a running app with seed data

Goal: the app runs on `npm run dev` with the same starter data the storefront shows (16 products, 8 categories, 3 home shelves, reviews, brand offers, store settings), and the checks pass.

The whole setup is one idempotent command, `scripts/setup.mjs`:

```bash
npm run setup               # Node check → npm ci (if needed) → next typegen → seed the database
npm run setup -- --verify   # the same, then tsc, lint and the backend tests
```

It never deletes data. Run it, read its summary, and use the steps below to understand or repair a failing step.
Argument `quick` = plain `npm run setup`; `verify` or no argument = `npm run setup -- --verify`.

## Steps

### 0. Orient (read, don't skip)
- `AGENTS.md` (architecture, commands, decisions not to undo; `CLAUDE.md` only imports it) and `docs/DECISIONS.md`: this is **Next.js 16.4** with `cacheComponents`. Read `node_modules/next/dist/docs/` before using any Next API.
- `git status`: an onboarding run must not touch uncommitted work.
- Is a dev server already running? `lsof -nP -iTCP:3000 -sTCP:LISTEN`. The user usually keeps `npm run dev` on :3000. **Don't start a second `next dev` without asking**; use theirs, or `next start` on another port (step 6).

### 1. Prerequisites
- Node **≥ 22.18** (`node -v`; developed on Node 24). The app itself needs 22.5 for `node:sqlite`; the seed, ERD and OpenAPI scripts import `.ts` files directly, which needs 22.18. The database is `node:sqlite`, built into Node, so there is no native build and no database server to install. `package.json` declares `engines.node`.
- npm (the lockfile is `package-lock.json`). Google Chrome only for headless screenshots (optional).

### 2. Dependencies: `npm ci`
- `setup` runs it only when `node_modules/` is missing or older than the lockfile.
- Expected noise: the `react-inspector` peer warning (from `swagger-ui-react`) and deprecation notices. They are not failures.

### 3. Route types: `npx next typegen`
`PageProps<"/route">`/`LayoutProps` come from generated files (`.next/types`, `next-env.d.ts`, both gitignored). Without this, `tsc` fails on a fresh clone. `next dev` also regenerates them.

### 4. Seed data: `npm run db:seed`
Creates `data/farmart.db` (gitignored; `FARMART_DB` overrides the path) and creates the schema with the same `ensureDatabase` the server runs on first open, fills it from `seed/catalog.json` (`seedDatabase` in `seed/seed.ts`, next to `app/`), then prints row counts against the seed:

| Seeded tables | Rows | Never seeded (made by browsing) |
|---|---:|---|
| `store_settings` 6 · `perks` 4 · `categories` 8 · `products` 16 · `shelves` 3 · `shelf_items` 16 · `reviews` 30 · `brand_offers` 4 | 87 | `sessions`, `cart_items`, `wishlist_items`, `recently_viewed`, `signups` |

- An existing up-to-date file is **kept**: products made through the form and the user's carts survive. The report lists them as `+ added` / `~ edited`.
- `npm run db:seed -- --reset` starts over and **drops that data**: ask the user first and name what goes.
- Commands, the seed's contents and how to change it: "Seed data reference" below.

**Which database command to run**

Check first with `npm run db:seed -- --check`. It is read-only and exits 1 if the file is missing, on another `SCHEMA_VERSION`, or short of seed rows (`!`). Then:
- Missing file, or only the schema version is wrong → `npm run db:seed`. Nothing is lost: the app would rebuild an old schema on first open anyway.
- The check passes → leave the file alone. Don't reset just to be clean.
- The user wants a clean start, or seed rows are missing → `--reset`, after they confirm the `+ added`/`~ edited` products and session rows the check listed.

### 5. Environment (optional)
No env file is needed to run. `.env*` is gitignored. Next loads `.env.local`:

| Variable | Default | Purpose |
|---|---|---|
| `FARMART_DB` | `data/farmart.db` | Database file; `:memory:` for throwaway runs (the tests use it). |
| `FARMART_ADMIN_TOKEN` | unset → every API product write is 401 | `Authorization: Bearer …` for `POST /api/v1/products` and `PUT /api/v1/products/{slug}`. The product form uses a Server Action and needs none. |
| `FARMART_PUBLIC_FORM` | unset → the product form can't save under `next start` | `1` turns form writes on in production. It has no sign-in, so only for a machine you trust. `next dev` always saves. |

Create `.env.local` only if the user wants API writes. Never commit it.

### 6. Verify and run
1. `npm run setup -- --verify` (or `npx tsc --noEmit`, `npm run lint`, `npm test`). Expected:
   - tsc: clean.
   - lint: one known warning in `app/api/hello/route.ts`.
   - tests: 121 passing in about a second. They use their own `:memory:` DB, never `data/farmart.db`.
2. Start the app:
   - `npm run dev` → http://localhost:3000, if nothing listens there yet.
   - For a production-like check without touching the user's DB:
     ```bash
     FARMART_DB=<scratchpad>/test.db npm run build
     FARMART_DB=<scratchpad>/test.db npx next start -p 3457
     ```
3. Smoke test (replace the port as needed):
   ```bash
   curl -s localhost:3000/api/v1/store                                   # {"name":"Farmart Grocery",…}
   curl -s 'localhost:3000/api/v1/products?pageSize=1' | grep -o '"total":[0-9]*,"page"'   # "total":16 on a fresh seed (items carry their own stock.total)
   for u in / /products /products/blood-oranges-1kg-net /cart /docs /database; do echo "$u $(curl -s -o /dev/null -w '%{http_code}' localhost:3000$u)"; done   # all 200
   curl -s -o /dev/null -w '%{http_code}\n' localhost:3000/products/nope  # 404 (proxy.ts)
   ```
4. Stop any server you started yourself.

### 7. Report
Tell the user in their language:
- Node version, what `setup` installed or skipped, and the seed counts (or what the existing DB held).
- The check results, the URL to open, and anything left for them, such as restarting their dev server after a `--reset` or creating `.env.local`.

## Where things are, once it runs

| URL / command | What |
|---|---|
| `/`, `/products`, `/products/<slug>`, `/products/new`, `/cart`, `/wishlist`, `/recently-viewed`, `/account` | Storefront, all backed by SQLite through `/api/v1` |
| `/docs` · `swagger.json` | API spec (22 operations); `npm run openapi` regenerates |
| `/database` · `DATABASE.md` | Database diagram; `npm run erd` regenerates |
| `/design` · `DESIGN.md` · `npm run storybook` (:6006) | Design system |
| `/overview` | UI flow map |
| `npm run test:report` → `reports/index.html` | HTML test + coverage report |

## Seed data reference

The seed lives in the top-level `seed/` folder, next to `app/` and outside it: `seed/catalog.json` (the data) and `seed/seed.ts` (`seedDatabase`, which inserts it in one transaction and does nothing when `products` already has rows). The app's `ensureDatabase` creates only the schema and the six `store_settings` rows, so a database the app made on its own is empty (the home page shows an empty state) until `npm run db:seed` runs. `scripts/seed-db.mjs` (`npm run db:seed`) creates the file, seeds it, and compares it with a fresh in-memory seed. The tests load the same seed into every test database.

| Command | Effect |
|---|---|
| `npm run db:seed` | Create and seed if the file is missing, empty or on an old schema; otherwise keep it. Prints counts against the seed. |
| `npm run db:seed -- --check` | Read-only report. Exits 1 if the file is missing, on the wrong schema version, or short of seed rows. |
| `npm run db:seed -- --reset` | Delete the file (and `-wal`/`-shm`), then seed. **Destructive.** |
| `npm run db:reset` | Only delete; the next request creates an empty database, so run `npm run db:seed` after it. |
| `FARMART_DB=<scratchpad>/test.db npm run db:seed -- --reset` | Throwaway database for experiments. Never experiment on the user's `data/farmart.db`. |

What a fresh seed holds (schema version 2):

| Table | Rows | Source |
|---|---:|---|
| `store_settings` | 6 | In `ensureDatabase` (app config, not seed data): `Farmart Grocery`, `(800) 332-6566`, support `24/7`, free delivery from `50`, same-day cutoff `14:00`, delivery fee `4.99`. |
| `perks` | 4 | `perks` in `catalog.json` |
| `categories` | 8 | `categories`. Products per category: Fruits & Vegetables 5, Breads & Sweets 4, Raw Meats 3, Wine & Spirits 2, Frozen Seafoods 1, Milk & Dairy 1, Coffee & Tea 0, Pet Foods 0. The empty two are a known gap. |
| `products` | 16 | `products`: 6 on sale (`oldPrice`), 4 with stock tracking (`stock`/`sold`). Sample slug: `blood-oranges-1kg-net`. |
| `shelves` / `shelf_items` | 3 / 16 | `shelves` in `catalog.json`: 4, 6 and 6 products → `top-saver`, `best-sellers`, `new-this-week`. |
| `reviews` | 30 | `sampleReviews`, up to 2 per product and never more than its review count. |
| `brand_offers` | 4 | `brandOffers`: FOODPOUCH, TEA JOY, SODA BRAND, FARMART. |

If these numbers no longer match what `npm run db:seed` prints on a fresh file, `seed/catalog.json` changed: trust the script and update this table.

**Changing the seed**
- **Rows:** edit `seed/catalog.json`, then `npm run db:seed -- --reset` (with the user's OK).
  - Product names must be unique (slugs come from names), and none may slugify to `new`.
  - A product's `category` must be in `categories`, and `oldPrice` must be greater than `price`. Keep `sold` ≤ `stock`.
  - Shelves list products by name from `products`. A brand offer needs a `category` or a `productBrand`.
  - The DDL's `CHECK`s and foreign keys reject bad rows, and the transaction then fails the whole seed with SQLite's message.
- **Tables or columns:** edit `DDL` in `schema.ts`, bump `SCHEMA_VERSION`, describe the columns in `SCHEMA_DOCS`, and write them in `seedDatabase` (`seed/seed.ts`). Then run `npm run erd`. A version bump rebuilds every existing database on its next open, which drops sessions and products made through the form.
- Afterwards: `npm test` (tests read stock and prices from the DB, so they follow the seed) and `npm run erd -- --check`.

## Troubleshooting

| Symptom | Cause → fix |
|---|---|
| `ERR_UNKNOWN_BUILTIN_MODULE: node:sqlite`, or setup stops at the Node check | Node < 22.18. Install Node 24 (nvm/fnm/volta), then re-run `npm run setup`. |
| `ExperimentalWarning: SQLite is an experimental feature` | Normal, printed once per process. |
| tsc: `Cannot find name 'PageProps'` | Route types missing: `npx next typegen` (step 3). |
| Pages render but show no products (home says "No products yet"); `db:seed -- --check` reports `!` rows | The database is empty: the app never seeds itself, and a deleted file plus a server restart creates an empty one. Run `npm run db:seed` (safe on an empty file, deletes nothing). Use `--reset` only after asking, if rows are partly missing. |
| `database is locked` | Another process holds a write lock for over 10s (busy_timeout). Close any `sqlite3` shell on the file. |
| After deleting `data/farmart.db` or `--reset`, pages still show the old data | The running server keeps the deleted file open (`globalThis` handle) and `"use cache"` loaders serve cached data. Stop `npm run dev`, delete or reset, start it again, then run `npm run db:seed`: the app itself creates an empty database. |
| Product page answers 500 `NEXT_STATIC_GEN_BAILOUT` | A page awaits data outside `<Suspense>` (see AGENTS.md, "Next.js gotchas"). Code bug, not setup. |
| `POST /api/v1/signups` answers 429 | In-memory rate limit (per 10 min: 5 per client, 50 in total): restart the server. |
| `POST /api/v1/products` answers 401 | `FARMART_ADMIN_TOKEN` unset or wrong (step 5). |
| Port 3000 in use | The user's dev server: use it, or `next start -p <other>` after a build. |

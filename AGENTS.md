<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md

This file provides guidance to AI coding agents (Claude Code, Codex, Cursor, …) when working with code in this repository.

Farmart Grocery: a demo grocery storefront built with Next.js 16 (App Router), React 19 and Tailwind CSS v4. Every page reads and writes a SQLite database through the `/api/v1` API or its in-process query layer (see "Backend" below). The starter data is not in the app: it lives in the top-level `seed/` folder, next to `app/`. `app/data/catalog.ts` holds only the `Product` type and helpers, and `app/data/samples.ts` the small fixtures for `/design`, Storybook and the OpenAPI examples.


## Getting started (fresh clone, or back after a break)

Run `/onboard` (the project skill in `.agents/skills/onboard/SKILL.md`), or `npm run setup -- --verify` directly. It checks Node, installs dependencies, generates route types, loads the starter data from `seed/` into `data/farmart.db`, verifies with tsc, lint and tests, and smoke-tests the app. The skill holds the full steps, the database-state rules and the troubleshooting table.

Two rules to keep even without the skill:
- Check the database first with `npm run db:seed -- --check` (read-only), and use `--reset` only after the user confirms what it drops (form-made products, carts and sessions).
- Check `lsof -nP -iTCP:3000 -sTCP:LISTEN` before starting a server. Use the user's dev server if it runs, and stop any server you start yourself.

The seed snapshot table in the skill ("Seed data reference") is hand-copied: update it when `seed/catalog.json` or `seedDatabase` changes.

## Instructions, skills and docs

- **`AGENTS.md` is the one instructions file.** `CLAUDE.md` contains only `@AGENTS.md`, so edit this file, never `CLAUDE.md`.
- **Project skills live in `.agents/skills/<name>/SKILL.md`** (readable by any agent). `.claude/skills/<name>` is a symlink to each one for Claude Code, so a new skill needs the file plus `ln -s ../../.agents/skills/<name> .claude/skills/<name>`. The `impeccable` skill is the exception: it is installed by `npx impeccable install` into `.claude/skills/`.

| Skill | Use it when |
|---|---|
| `onboard` | Setting up from a clone, loading the starter data (`seed/`), or the app shows no data |
| `db-diagram` | The DDL, `SCHEMA_DOCS`, `SCHEMA_VERSION` or `LOGICAL_LINKS` changed, or you need the schema overview |
| `design-system` | Adding or changing a component, a token, `DESIGN.md`, `/design` or a story |
| `api-spec` | Adding or changing an `/api/v1` endpoint, schema or error code (`openapi.ts`, `swagger.json`) |
| `backend` | Changing `app/_lib`, `app/api`, `proxy.ts`, caching, sessions, search or the database layer |
| `testing` | Writing or debugging a test (Vitest or Playwright), or `npm run test:report` / coverage |
| `code-review` | Reviewing code changes. It always runs the linters before reporting. It replaces Claude Code's built-in `/code-review` in this project |
| `overview-map` | Adding a route or a cross-page link (`app/overview/flow.ts`) |
| `graphify` | Building or querying the knowledge graph in `graphify-out/` (see "Knowledge graph" below) |
| `caveman`, `ultracave`, `megacave`, `caveman-commit`, `caveman-review`, `caveman-compress`, `caveman-help` | The user asks for terse replies, commit messages or reviews, or to compress a memory file. Each skill's description has its trigger |
| `grill-me`, `grilling` | The user wants a plan or design questioned before building. `/grill-me` is user-invoked and runs `grilling`. Both are copied from `mattpocock/skills` (MIT), so keep them as upstream |

- **Design decisions** are in `docs/DECISIONS.md` (headlines under "Design decisions so far" below). Put long, rarely needed detail in a skill or `docs/`, not in this always-loaded file.
- **`ironman` subagent** (writes code to best practice): its rules are in `.claude/agents/ironman.md`, and `.codex/agents/ironman.toml` tells Codex to read that file. Edit the rules there only; keep the two `description` lines the same.
- **Command guard hook:** `.claude/settings.json` (Claude Code) and `.codex/hooks.json` (Codex) run a `block-dangerous.mjs` before shell commands that denies recursive forced deletes (`rm -rf`) and force pushes. Each agent has its own copy of the script, differing only in how it reports a denial, so change both together.

## Knowledge graph (graphify)

`graphify-out/` (gitignored) is a generated graph of the code and docs (`graph.json`, `graph.html`, `GRAPH_REPORT.md`). Never edit it by hand. It is a snapshot, so read the file it points to before relying on an answer.

When `graphify-out/graph.json` exists, use it to find code:

```bash
graphify def <name>              # where it is defined
graphify callers <name>          # call sites (`callees`, `importers <file>`, `tests <name>`, `outline <file>` work the same way)
graphify query "<question>"      # how a feature spans files
graphify update .                # after code changes: re-extracts code only, no model calls
```

- Doc and image changes need `/graphify . --update`, which spends model tokens.
- With no graph, search with `grep`. Don't run a full build unasked: it costs hundreds of thousands of tokens.
- The vendored `impeccable` scripts make up a large share of the graph. Skip `.claude/skills/impeccable` results for app questions.
- `callers` cross-checks with `rg`. Without `rg` installed it says so and may under-report, so confirm with `grep`.

## Lint every code change (required)

After **every** round of work that adds, changes or removes code, run the linter before reporting the work as done. This applies to all agents, including for one-line edits and deletions (removing code is what leaves unused imports behind).

```bash
npm run lint                             # ESLint over the whole repo: must exit 0 with no errors and no warnings
npx @google/design.md lint DESIGN.md     # also required when DESIGN.md or UI components changed: 0 errors, 0 warnings
```

- Fix what it reports. Don't silence a rule with `eslint-disable`, a new ignore entry or a looser config without asking the user.
- Run it again after the last edit: a result from before that edit doesn't count.
- State the result in the final report. If it couldn't run or still fails, say so and show the output.
- Lint does not replace `npx tsc --noEmit` or `npm test`.
- **A Stop hook backs this up** (`scripts/lint-on-stop.mjs`, wired in `.claude/settings.json` and `.codex/hooks.json`). When an agent is about to finish and linted files changed since the last clean run, it runs the same linters; a failure blocks the stop once. It is a safety net, so still run lint yourself. Codex runs it only after the hook is trusted with `/hooks`.

## Commands

```bash
npm run setup                        # fresh clone → ready: Node check, npm ci if needed, next typegen, seed the DB (`-- --verify` adds tsc, lint, tests)
npm run dev                          # dev server on http://localhost:3000 (also regenerates route types)
npm run build                        # production build; also type-checks and prerenders every route
npm run lint                         # eslint (next core-web-vitals + typescript + storybook), fails on any warning
npm test                             # Vitest: backend unit + integration tests (in-memory SQLite, no server)
npm run test:coverage                # the same with v8 coverage of app/_lib, app/api and proxy.ts
npm run test:report                  # tests + coverage → reports/index.html (single-file HTML report, open from disk; gitignored)
npm run test:e2e                     # Playwright: seed data/e2e.db, `next build` (replaces .next/), `next start` on :3100, run e2e/
npx tsc --noEmit                     # type-check only
npm run openapi                      # write swagger.json from app/docs/openapi.ts (`-- --check` fails if stale)
npm run erd                          # write DATABASE.md from app/_lib/db/schema.ts (`-- --check` fails if stale)
npm run db:reset                     # delete data/farmart.db; the next request re-creates it empty (run `db:seed` for the starter data)
npm run db:seed                      # create/seed data/farmart.db now and report it vs the seed (`-- --check` read-only, `-- --reset` start over)
npx next typegen                     # regenerate route types after adding a route when dev isn't running
npx @google/design.md lint DESIGN.md # validate DESIGN.md; keep it at 0 errors / 0 warnings
npm run storybook                    # Storybook dev server on http://localhost:6006
npm run build-storybook              # static Storybook build into storybook-static/ (eslint-ignored)
.claude/skills/impeccable/scripts/impeccable detect --no-advisory --viewport 390x844 http://localhost:<port>/  # design detector on a rendered page (also 1280x800)
.claude/skills/impeccable/scripts/impeccable shot http://localhost:<port>/ --viewport 390x844 --out <dir>      # true mobile screenshot (headless Chrome can't go below ~500px wide)
```

Backend changes need `npm test` (see "Tests" below). UI changes need `npm run test:e2e`, plus `tsc`, `lint`, `build` and the DESIGN.md linter, then fetch the affected routes (`npm run dev`, or `npx next start -p <port>` after a build). Unknown product slugs must return HTTP 404 (see `proxy.ts` below).

- Test against a throwaway database, never the dev server's `data/farmart.db`: `FARMART_DB=<scratchpad>/test.db npm run build`, then `FARMART_DB=… FARMART_ADMIN_TOKEN=… npx next start -p <port>`. Add `FARMART_PUBLIC_FORM=1` to test saving through the product form.
- After a write, re-fetch the affected pages, not just the API: a product page that reads uncached data outside `<Suspense>` builds fine but answers 500 (`NEXT_STATIC_GEN_BAILOUT`) once its cache entry is invalidated or for a product created after the build.
- Rate limits are in memory, per 10 minutes: `POST /signups` 5 per client and 50 in total; new guest sessions 60 per client and 1000 in total (a request that fails gives its hits back). Repeated local test runs may need a server restart.

To check a client-rendered page visually (for example `/overview`, whose React Flow nodes only render in the browser), take a screenshot with headless Chrome against `next start`. Use the scratchpad for the PNG, not the repo:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
  --window-size=1440,1250 --virtual-time-budget=10000 --screenshot=<out>.png http://localhost:<port>/overview
```

## Next.js gotchas in this repo

- Read `node_modules/next/dist/docs/` before using a Next.js API (see AGENTS.md). This version differs from older releases.
- `next.config.ts` enables **`cacheComponents`** and `partialPrefetching`. Because of that:
  - Route segment config such as `export const dynamicParams` is rejected. Handle unknown slugs with `notFound()` instead.
  - The prerendered shell is sent with `200` before a page runs, so a page's `notFound()` alone gives a soft 404 (200 + `noindex`). `proxy.ts` (Next 16's renamed middleware, Node runtime) checks `/products/:slug` and `/products/:slug/edit` against the products table (`productExists`, one query per request, so new and renamed products are known at once) and rewrites unknown slugs to an unmatched path, which serves `app/not-found.tsx` with a real 404. A new dynamic route needs the same treatment.
  - Client components that call `useSearchParams()` must be rendered inside `<Suspense>`. `/products` → `ProductBrowser` is an example.
- Type page props with the global `PageProps<"/route/[param]">` helper (and `LayoutProps`). `params` is a Promise and must be awaited. These types come from generated route types, so a new route fails `tsc` until `next dev` or `next typegen` has run.
- Dynamic product routes (`/products/[slug]` and `/products/[slug]/edit`) use `generateStaticParams` over the DB's slugs (`loadProductSlugs`).
  - The page component renders only the static frame and awaits `params` **inside `<Suspense>`** (the Partial Prefetching pattern from `node_modules/next/dist/docs/01-app/02-guides/incremental-static-regeneration-cache-components.md`).
  - Awaiting `params` or the data above the boundary works for the build's slugs, but a product created later, or one whose cache tag a write just invalidated, then fails at request time with a 500.
- Tailwind v4 is configured CSS-first through the `@tailwindcss/turbopack` loader. `app/globals.css` holds only `@import "tailwindcss"`, an `@theme` block for the Geist fonts, and a small `@layer base` for browser surfaces: the global `:focus-visible` ring (2px zinc-900, 2px offset) and amber-200 `::selection`. Don't add `outline-none` to controls, because it would hide that ring. There is no `tailwind.config` and no other custom CSS: page colors are set as utility classes (the `<body>` in `app/layout.tsx` is `bg-white text-zinc-800`). Dark mode is intentionally unsupported.

## Architecture

### UI source of truth

`DESIGN.md` defines the tokens and components, `app/components/` implements them and pages only compose them. New UI must use those tokens and components. When you add or change a component, update **both** `DESIGN.md` (YAML + prose) and the `/design` showcase (`app/design/`), and give a new component a Storybook story. Keep `npx @google/design.md lint DESIGN.md` at 0 errors and 0 warnings. The linter's rules, the token conventions, and the `/design` and Storybook details are in the `design-system` skill (`.agents/skills/design-system/SKILL.md`).

### Components (`app/components/`)

- They are small and token-driven. They are server components by default; only the interactive ones are `"use client"` (`Dialog`, `ProductBrowser`, `ProductForm`, `QuantityStepper`, `Tabs`, …).
- **Pages contain no styling of their own beyond grid layout.** Each storefront page is `PageShell` (white canvas, `SiteHeader`, `<main>`, `SiteFooter`; `buyBar` reserves room for product detail's mobile `BuyBar`) wrapping `PageHeader` / `PageBand` and `Container` sections filled with composites such as `ProductShelf`, `ProductGrid`, `ProductInfo` and `ProductFormPage`. If a page needs new markup, add or extend a component instead of styling inline.
- `ProductGrid` has three layouts (`shelf`, `saver`, `browse`). Use it rather than mapping `ProductCard`s by hand.
- `Button.tsx` exports class strings (`primaryButtonClass`, `secondaryButtonClass`, `heroButtonClass`, `categoryButtonClass`) so a `<Link>` can be styled as a button. `Form.tsx` holds every form control and the field/hint/error pattern.
- `Dialog` wraps the native `<dialog>` with `showModal()`.
- `ProductForm` validates as you type with the server's own rules (`validateProductInput`) and saves through the `saveProduct` Server Action (`_lib/actions.ts`).
  - The action runs the same validation and writes as `POST`/`PUT /api/v1/products` in-process, so the browser never holds the admin token. There is no sign-in, so a production server refuses these writes unless `FARMART_PUBLIC_FORM=1`; `next dev` always allows them.
  - Server errors (such as a taken name) come back under their field.
  - On success the action calls `updateTag` for products and categories and the form opens a dialog. A rename redirects to the new product page instead, because the old edit URL is gone; the form passes the redirect through with `unstable_rethrow`.
- Client components that call the API use `_lib/api/client.ts`: `apiFetch` (throws `ApiClientError` carrying the `Problem`), and `useApi(path, event)`.
  - `useApi` loads on mount and listens for a window event. `emit(CART_EVENT | WISHLIST_EVENT, value)` after a write keeps `HeaderBadges`, `CartView`, `WishlistButton` and the rest in sync without a store.
  - The event names live in `_lib/api/types.ts`, so server components can import them too.

### Backend (`app/_lib/`, `app/api/v1/`)

The details (query layer, API handler conventions, search, guest session, admin writes, caching) are in the `backend` skill (`.agents/skills/backend/SKILL.md`). The rules that break things silently, or that every change must respect:

- **Database:** SQLite through Node's built-in `node:sqlite` (synchronous, no native build; Node ≥ 22.5, and ≥ 22.18 for the scripts that import `.ts` directly). `_lib/db/client.ts` opens `data/farmart.db` lazily (override with `FARMART_DB`, `:memory:` works); `_lib/db/schema.ts` holds the DDL and `ensureDatabase` (`SCHEMA_VERSION` 2). Money is integer cents (`*_cents`).
- **No seed in the app.** A new or deleted database has the schema and store settings only; `npm run db:seed` loads the starter catalog from `seed/`. An empty database is a supported state. Deleting the file while `next dev` runs resets nothing (the server keeps the unlinked file open), so stop the server first.
- **Bump `SCHEMA_VERSION` after a DDL change**, and update the database diagram in the same change. A version mismatch drops and re-creates the whole DB, which **discards products created through the form and every session's cart and wishlist**.
- **API handlers** are `api(async (req, ctx) => …)` from `_lib/api/http.ts`. It awaits `connection()` (without it Next prerenders a build-time snapshot of a synchronous DB read) and turns a thrown `ApiError` into a `Problem` response. Build errors from the shared catalog, never by hand.
- **Server components** read through `_lib/data.ts` (the query layer, no HTTP hop). Its `load*` functions are `"use cache"` with `cacheLife("hours")` and a tag; a write must invalidate the tag (`updateTag` in the Server Action, `revalidateCatalog()` in the API).
- **Admin:** `POST`/`PUT /products` need `Authorization: Bearer $FARMART_ADMIN_TOKEN`; unset means always 401. The product form saves through a Server Action instead and holds no token (off in production unless `FARMART_PUBLIC_FORM=1`).
- **Honest stubs:** `GET /account` always answers 401 (no sign-in) and `POST /signups` sends no email.
- `CategoryGrid`, `BrandGrid`, `PerksList`, `SiteHeader`, `SiteFooter` and `SearchBar` take `categories`/`brands`/`perks`/`store` props, which pages fill with DB data. They have no catalog default: `/design` and Storybook pass the fixtures from `samples.ts` (`sampleCategories`, `sampleBrands`, `samplePerks`).
- Never import `_lib/data` or `_lib/db` into a component that a story renders: `node:sqlite` can't bundle for the browser. That is why `UtilityPage` no longer includes `PageShell`; the pages wrap it.
- `app/data/samples.ts` (`productDto`, `sampleCart`) holds the fixtures (`sampleProducts`, `sampleCategories`, `sampleBrands`, `samplePerks`, `sampleReviews`) and builds API-shaped sample data from them for `/design`, stories and the OpenAPI examples.
- **Still static:** the header nav's hard-coded links ("Fresh", "Frozen"), the `/overview` flow map's sample URLs, and `/design`/Storybook defaults. Every page's data comes from the DB.

### Tests (`tests/`, `vitest.config.mts`)

`npm test` (Vitest, in-memory SQLite, no server, about a second) must pass after any backend change. `npm run test:e2e` (Playwright in `e2e/`, the installed Chrome, about a minute including the build) must pass after a change to pages, components, routes or `proxy.ts`. **A fixed bug gets a regression test**: in `e2e/regressions.spec.ts` if it shows in the browser, in `tests/` otherwise. Each test gets a fresh `:memory:` database seeded from `seed/`, so the dev server's `data/farmart.db` is never opened. Read stock and prices from the DB (`unitsLeft`, `getProductDetail`) or from `seed` in `tests/helpers.ts`; don't hard-code catalog numbers. The setup, helpers, mocks and the HTML report (`npm run test:report`) are in the `testing` skill (`.agents/skills/testing/SKILL.md`).

### Database document (`DATABASE.md`, `/database`)

- `app/_lib/db/erd.ts` (`buildErd()`) reads the real `DDL` back from an in-memory SQLite DB, so the diagram can't drift from the app's tables. `npm run erd` writes `DATABASE.md` (generated, never edit by hand) and `/database` renders the same data as a diagram plus a card per table.
- **Keep it current: every change to the DDL, `SCHEMA_DOCS`, `SCHEMA_VERSION` or `LOGICAL_LINKS` must update the database diagram in the same change.** Run `/db-diagram update` (the project skill in `.agents/skills/db-diagram/SKILL.md`), or at least `npm run erd` followed by `npm run erd -- --check`, and commit the regenerated `DATABASE.md`. A schema change without a regenerated `DATABASE.md` is unfinished. `/db-diagram` with no argument gives an overview of the schema.
- Table and column descriptions live in `SCHEMA_DOCS` next to the DDL; `--check` fails on a stale `DATABASE.md` and on anything missing from `SCHEMA_DOCS`. The skill has the update steps and the diagram conventions.

### Data (`app/data/catalog.ts`, `samples.ts`)

`catalog.ts` has no data: the `Product` type and pure helpers (`productSlug`, `productHref`, `categoryHref`, `brandHref`, `brandCardHref`, `productSku`, `unitsLeft`, `unitPrice`). The starter catalog (16 products, 8 categories, 3 shelves, perks, reviews, brand offers) is `seed/catalog.json`, loaded by `seedDatabase` (`seed/seed.ts`) from `npm run db:seed`, `/onboard` and `tests/setup.ts`. Tests import the same data through `seed` in `tests/helpers.ts`.
- Featured `brands` are promo names. Most of them sell no catalog product, so `brandCardHref` sends each card to its offer's `category`, or to a brand filter only when `productBrand` is set.

- Slugs are derived from product names. Names must therefore be unique: the `products.name` and `products.slug` columns are `UNIQUE`, and the seed looks products up by name.
- No product may slugify to `new`, which would collide with the static `/products/new` route.
- `ProductCard` re-exports `Product` for backward compatibility.

### Routes

- `/`: home.
- `/products`: the list. `ProductBrowser` filters, sorts and pages through `GET /api/v1/products`, with facet counts from the response; price and rating filters map to `minPrice`/`maxPrice`/`minRating`. URL presets: `?q=` (name/brand search, from `SearchBar`), `?category=`, `?brand=`, `?sale=1` and `?sort=` (a `SORT_KEYS` value such as `price-asc`). `ProductBrowser` keys its inner state on the query string, so a link that changes only the query resets the filters.
- `/products/[slug]`: product detail.
- `/products/new` and `/products/[slug]/edit`: both render `ProductFormPage`.
- `/cart`, `/wishlist` and `/recently-viewed`: `UtilityPage` + a client view of the guest session's data (empty states when there's nothing yet). `/cart` also suggests products that would reach free delivery (`GET /cart/suggestions`). Checkout is a disabled button with a note.
- `/account`: `UtilityPage` + `AccountView`, which shows its empty state because the API answers 401 until sign-in exists.
- `/design`: the style guide, linked from the footer's "Behind the demo" column ("Design system").
- `/overview`: a UI flow map (dev tool), linked from the footer's "Behind the demo" column ("UI flow map").
- `/docs`: the API spec (dev tool), linked from the footer ("API spec"). See "API spec" below.
- `/database`: the database schema, ER diagram and table reference (dev tool), linked from the footer ("Database schema"). See "Database document" above.
- **No dead links:** a link must never be `href="#"` in `app/` (stories may still use it). Every header, tile, banner, tab and dialog link points at a real route.

### API spec (`app/docs/`)

`app/docs/openapi.ts` is the OpenAPI 3.1 contract for `/api/v1` (every operation is implemented), exported to `swagger.json` and rendered at `/docs`. When a page starts reading or writing new data, or an endpoint, schema or error code changes, update `openapi.ts` in the same change and run `npm run openapi`. Details (error shape, the Swagger UI loader, conventions) are in the `api-spec` skill (`.agents/skills/api-spec/SKILL.md`).

### `/overview` UI flow map (`app/overview/`)

A hand-maintained React Flow map in `app/overview/flow.ts`. **When you add a route or a cross-page link, update that file.** How it works is in the `overview-map` skill (`.agents/skills/overview-map/SKILL.md`).

## Design decisions so far

These were deliberate choices. Don't undo them without asking. The full list, with what changed and why, is in `docs/DECISIONS.md`; read it before changing anything below. Add a new numbered entry there when the user makes a lasting design or architecture decision.

1. Pure CSS → Tailwind
2. DESIGN.md made lint-clean
3. `/design` renders the real components
4. Pages follow the system
5. Pages became composition only
6. Remaining accessibility and 404 issues closed
7. Storybook added
8. `/overview` UI flow map added
9. Known gaps from the `/overview` mapping closed
10. Impeccable skill installed and audit applied
11. Impeccable critique of `/` (22/40) fixed in full
12. Every page on the real API
13. Onboarding skill
14. Database diagram became a real page
15. Seed data left the app
16. Instructions split into `AGENTS.md`, skills and `docs/`
17. Free-delivery upsell: progress bar and cart suggestions, real data only
18. Playwright E2E regression tests on a production build and a throwaway database

## Known gaps

- The "Coffee & Tea" and "Pet Foods" categories have no products, so their tiles open an empty result (with the `empty-state`). Shelf tabs leave them out.
- The only wishlist control is product detail's `WishlistButton`. Cards have no heart.
- There is no sign-in or checkout: `/account` always shows its empty state, Checkout is disabled, and the sign-up stores the address but sends no email.
- Where form writes are on (`next dev`, or production with `FARMART_PUBLIC_FORM=1`), anyone can create or edit products: the Server Action has no auth. Only the HTTP API is protected by `FARMART_ADMIN_TOKEN`. Open security items are in `docs/SECURITY.md`.
- The signup rate limit is in memory, so it resets on restart and isn't shared between server instances.
- Products can't be deleted (the spec has no `DELETE /products/{slug}`).
- `SearchBar` doesn't show the current `?q=` after submitting. The query appears only as a filter chip.
- The header has no delivery-slot or postcode chip: that would need claims the demo can't back.
- Header and UI icons are emoji (👤 ♡ 🛒 🔍 ☰). The impeccable craft floor recommends a drawn SVG icon set; this hasn't been done, because it would change the visual identity.

## Visual conventions to preserve

- Emoji on pastel `-50`/`-100` tiles stand in for product photos.
- Amber is the only action color. Red is reserved for sale prices, urgency and errors.
- Text is compact: 11–14px for UI, never below 11px. `micro` and `eyebrow` were raised from 10px to 11px after the impeccable audit, because 10px functional text fails its legibility floor.
- The lightest text gray is zinc-500 (`subtle` = `muted`). zinc-400 fails AA and is only allowed for `disabled:` states. On zinc-100 surfaces use zinc-600.
- Inner pages open with `SiteHeader` followed by a `surface-band` (`bg-zinc-100/70`) strip holding the `Breadcrumb` (`PageHeader`, or a bare `PageBand` on product detail).

---
name: backend
description: How the Farmart Grocery backend works: the SQLite layer (node:sqlite, ensureDatabase, schema versions), the query layer, the /api/v1 route handlers (api() wrapper, Problem errors, Reply), search and facets, the guest session cookie, admin token and cache invalidation, "use cache" loaders and the server-component data flow. Use when writing or changing anything in app/_lib, app/api, proxy.ts or app/_lib/data.ts, adding an endpoint, touching cart, wishlist, sessions, search, caching or revalidation, or debugging a 500, a stale page or an empty database.
user-invocable: true
---

# backend: database, query layer and API

Source of truth for the backend conventions. The contract itself (every operation, schema and error) is in the `api-spec` skill; the tests are in the `testing` skill; DDL changes also follow `db-diagram`. Run `npm test` after any change here.

- **Database:** SQLite through Node's built-in `node:sqlite` (synchronous, no native build). The app requires Node ≥ 22.5. The scripts that import `.ts` directly (`setup`, `db:seed`, `erd`, `openapi`: type stripping plus `module.registerHooks`) need ≥ 22.18, which is the `engines.node` in `package.json`. `@types/node` is v24 for its types. It prints an `ExperimentalWarning` once per process.
  - `_lib/db/client.ts` opens `data/farmart.db` lazily (override with `FARMART_DB`, `:memory:` works). It is cached on `globalThis`, and the file is gitignored.
  - `_lib/db/schema.ts` holds the DDL and `ensureDatabase` (`SCHEMA_VERSION` 2). Tables: `store_settings`, `perks`, `categories`, `products`, `shelves`, `shelf_items`, `reviews`, `brand_offers`, and the per-session `sessions`, `cart_items`, `wishlist_items`, `recently_viewed` and `signups`. Money is integer cents (`*_cents`). On first open it creates the schema and store settings:
    - A missing or deleted `data/farmart.db` comes back on the next request with the schema and store settings only. There is **no seed in the app**: `npm run db:seed` loads the starter catalog from `seed/`. An empty database is a supported state (home shows an empty state, lists are empty, `generateStaticParams` returns a placeholder slug because Cache Components rejects an empty list).
    - `npm run db:seed` (`scripts/seed-db.mjs`) creates the file and loads `seed/catalog.json` into it. It compares the file with a fresh in-memory seed and lists added/edited/missing products and session rows.
    - `--check` is read-only. `--reset` deletes the file and seeds again (destructive). `db:seed` also fills a database that exists but has no products.
    - Deleting the file while `next dev` runs doesn't reset anything: the server keeps the unlinked file open through its `globalThis` handle, and `"use cache"` loaders keep serving cached data. Stop the server, delete or `--reset`, then start it again.
    - After any DDL change, update the database diagram (`/db-diagram update`, see the `db-diagram` skill).
    - Bump `SCHEMA_VERSION` after a DDL change: a version mismatch drops and re-creates the whole DB, which **discards products created through the form and every session's cart and wishlist**.
  - `_lib/db/queries.ts` (store, home, shelves, categories, brands, search), `products.ts` (detail, related, reviews, `createProduct`/`updateProduct`, which return `slug-conflict`/`not-found` results instead of throwing) and `session.ts` (cart, wishlist, recently viewed, signups) return the spec's response shapes. Rows are spread into plain objects, because React refuses null-prototype rows in Client Component props.
- **Search** (`searchProducts`): `q` is a case-insensitive `LIKE` on `name || ' ' || brand` with `%`/`_` escaped. Filters combine with AND, and repeated `category`/`brand` values with OR. Facet counts are disjunctive: each facet ignores its own filter.
- **API** (`app/api/v1/**/route.ts`, all 22 operations in the spec): each handler is `api(async (req, { sessionId, ensureSession, body }, ctx) => …)` from `_lib/api/http.ts`.
  - `api` awaits `connection()`. Without it, Next would prerender a build-time snapshot of a synchronous DB read.
  - It adds `X-Request-Id` and `Cache-Control: no-store`, and maps a thrown `ApiError(code, detail)` to an `application/problem+json` `Problem`. Anything else is logged and answered as `500 internal`. Return a `Reply(status, body, headers)` for non-200 successes (201 + `Location`, 202, 204).
  - `body()` answers `400` for a non-object JSON body.
  - Validation: `_lib/api/productQuery.ts` checks `GET /products` parameters, and `productInput.ts` is shared by the form, the Server Action and the API.
- **Guest session:** the cart, wishlist and recently viewed belong to the HttpOnly `farmart_session` cookie (SameSite=Lax, 1 year). Only a write creates it (`ensureSession`); reads without one return empty collections. Cart quantities are capped by units left (`409 out-of-stock`), and delivery is $4.99, free from $50.
- **Admin:** `POST /products` and `PUT /products/{slug}` require `Authorization: Bearer $FARMART_ADMIN_TOKEN`, compared with `timingSafeEqual`. Unset means always 401. The form's Server Action has no auth, so it refuses writes in production unless `FARMART_PUBLIC_FORM=1`. API writes call `revalidateCatalog()` (`revalidateTag(…, "max")`, stale-while-revalidate, so the change shows from the second visit). The form's Server Action uses `updateTag`, which shows the change at once.
- **Honest stubs:** `GET /account` always answers 401 (no sign-in yet), and `POST /signups` stores the address and a code but sends no email; its 202 message says so. It is rate-limited per client and in total (in memory).
- **Abuse limits:** `api()` rejects a JSON body over 16 KB, limits new sessions (per client, then in total) and, for a request that fails, deletes its new session and gives the hits back. `clientKey` reads the last `X-Forwarded-For` hop, which is forgeable without a proxy, so keep a total limit beside any per-client one. Security headers are in `next.config.ts`; framing stays same-origin for `/overview`.
- **Shared contract** (`_lib/api/types.ts`, `_lib/api/problems.ts`): the DTO types, `SORT_KEYS`, `SHELF_IDS`, page-size limits, `productQueryString` and `toCardProduct` (DTO → the `Product` shape the components render). `openapi.ts` imports the same constants and error catalog, so the spec and the server can't drift.
- **Pages:**
  - Server components call `_lib/data.ts`, which uses the query layer directly, with no HTTP hop to their own API.
    - `loadHomeFeed` runs `connection()` (per request, inside `<Suspense>`).
    - The `load*` functions for product, related, reviews, slugs, brands, categories and store basics are `"use cache"` with `cacheLife("hours")` and a tag (`PRODUCTS_TAG`, `CATEGORIES_TAG`, `STORE_TAG`).
  - Per-session pages (`/cart`, `/wishlist`, `/recently-viewed`, `/account`) are static shells whose client views (`CartView`, `ProductCollectionView`, `AccountView`) fetch the API. Product detail mounts `RecordView` (POST `/recently-viewed`) and `WishlistButton`. Every "Add To Cart" posts to `/cart/items`.
  - `/` prerenders the header and footer as the static shell and streams the DB content (◐ in the build output).
  - Client components fetch `/api/v1/...`. `ProductBrowser` calls `GET /products` on every filter change: text inputs are debounced by 250ms, stale requests are aborted, the previous results stay dimmed while loading, and failures show the `Problem` title and detail with a retry button.
- **Header categories:** `PageShell` is an async server component. It awaits `loadCategories()` (`_lib/data.ts`) and passes the result through `SiteHeader` → `SearchBar` to fill the search scope select on every page.
  - `loadCategories` is `"use cache"` with `cacheLife("hours")` and `cacheTag(CATEGORIES_TAG)`. The header therefore stays in each page's static shell (○ pages show 1h/1d revalidate/expire in the build output), and the build reads the DB to prerender it.
  - Product writes invalidate it (see "Admin"). A direct DB edit shows up within an hour or after a rebuild.
- `ensureDatabase` creates the schema and store settings in one `BEGIN IMMEDIATE` transaction, because `next build`'s parallel workers open a new DB file at the same time.

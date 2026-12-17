---
name: testing
description: How the Farmart Grocery tests work: Vitest backend tests (in-memory SQLite seeded from seed/, mocked Next cache APIs, the Client cookie helper) and Playwright E2E regression tests in e2e/. Use when writing, changing or debugging a test in tests/ or e2e/, when npm test or npm run test:e2e fails, after fixing a bug, when asked for coverage, or for npm run test:report (reports/index.html).
user-invocable: true
---

# testing: Vitest backend tests and Playwright E2E

Vitest 5 (`environment: "node"`). `npm test` runs everything in about a second; there is no server and no build. Config is `vitest.config.mts`, tests live in `tests/`. Run `npm test` after any backend change (`app/_lib`, `app/api`, `proxy.ts`).

## How the tests are set up

- `tests/setup.ts` runs before every test file:
  - It sets `FARMART_DB=:memory:`, so the dev server's `data/farmart.db` is never opened.
  - Before **each test** it closes and forgets the cached DB handle, and loads the starter catalog from `seed/` (`seedDatabase`) into a new in-memory database, since the app seeds nothing itself. It also clears the rate-limit buckets and `FARMART_ADMIN_TOKEN`.
  - It mocks `connection()` from `next/server`, which only works inside a Next request, and replaces `next/cache` (`cacheLife`, `cacheTag`, `revalidateTag`, `updateTag`) with spies. Tests assert invalidation with `expect(revalidateTag).toHaveBeenCalledWith(PRODUCTS_TAG, "max")`.
- `tests/unit/`:
  - `validation.test.ts`: `validateProductInput`, `parseProductQuery`, `quantity`/`slug`, `cartError`.
  - `http.test.ts`: the `api()` wrapper (Problem shape, `Reply`, 500 handling, session cookie), `requireAdmin`, `rateLimit` (fake timers) and `clientKey`.
  - `db.test.ts`: schema version rebuild, SQL `CHECK`/FK constraints, `SCHEMA_DOCS` completeness, product writes, cart, wishlist, recently viewed and signups.
- `tests/integration/` imports the real `route.ts` handlers, `saveProduct` and `proxy`, and calls them with a `NextRequest`:
  - `tests/helpers.ts` has `Client`, which keeps the `farmart_session` cookie between calls like a browser, plus `SLUG`, `unitsLeft`, `validInput` and `seed` (the parsed `seed/catalog.json`, for expected counts and names).
  - A Server Action redirect is a thrown `NEXT_REDIRECT` error; read the target from its `digest`.
- `tests/edge-cases/` holds known bugs as `it.fails`, each asserting the correct behaviour (list and IDs in `docs/EDGE-CASES.md`). When a fix turns one red, change it to `it` and update the list.
- Read stock and prices from the DB (`unitsLeft`, `getProductDetail`) instead of hard-coding catalog numbers.
- `viewed_at`/`saved_at` have millisecond resolution, so ordering tests `sleep(2-3)` between writes.

## Report and coverage

- `npm run test:coverage` runs the same tests with v8 coverage of `app/_lib`, `app/api` and `proxy.ts`.
- `npm run test:report` (`scripts/test-report.mjs`) runs Vitest with the JSON reporter and coverage, then writes `reports/index.html`.
  - The report is one self-contained file: totals, coverage cards and a per-file table, and every test grouped by file and `describe`. It has All/Failed/Passed filters and a name search, and failure messages show inline.
  - Each file's description is the first `/** … */` comment of the test file, so start new test files with one.
  - It links to the istanbul line-by-line report in `reports/coverage/` and keeps coverage even when tests fail (`--coverage.reportOnFailure`). It exits with Vitest's code.
  - `reports/` and `coverage/` are gitignored and eslint-ignored.
- Vitest does not cover client components, `_lib/api/client.ts` or pages: the Playwright tests below do.

## Playwright E2E (`e2e/`, `playwright.config.ts`)

`npm run test:e2e` runs `scripts/e2e-server.mjs` (delete and seed `data/e2e.db`, `next build`, `next start -p 3100` with `FARMART_PUBLIC_FORM=1`), then the specs in the installed Google Chrome. It never opens `data/farmart.db`.

- **Side effect:** the build replaces `.next/` and the run leaves test products in it. Run `npm run build` again before `npm run start`.
- **Specs:** `smoke` (every route, real 404s, security headers), `shopping` (search, cart, wishlist, history, sign-up), `product-form` (create, edit, rename, taken name) and `regressions` (one test per fixed bug). A new route goes into `smoke.spec.ts`.
- **One server, one database, one worker.** Each test is its own visitor (cookie jar and `X-Forwarded-For`), so carts and rate limits don't leak between tests. Products are shared: give new ones a unique name, a low price (they stay out of cart suggestions) and the empty "Pet Foods" category (`fillProductForm` does), and don't assert catalog-wide totals.
- **Fixtures (`e2e/fixtures.ts`):** every test also fails on a page script or console error. Use `product(name)` for seed values, `putInCart` to start at the cart, `addButton` for a card's button (its accessible name is `Add To Cart : <name>`), and `settle(page)` instead of `networkidle`, which never arrives on `/overview`.
- **To test behaviour kept across navigation**, move with links and `goBack()`: `goto` reloads the page and hides bugs from `cacheComponents` keeping pages mounted.
- **A new regression test must be seen to fail** with the bug put back (in a copy of the project), or it proves nothing.
- A failure leaves a screenshot and trace in `reports/e2e/results/`; the HTML report is `reports/e2e/html/`. `npm run test:report` deletes `reports/`.
- `E2E_PORT` changes the port; `E2E_BUNDLED_CHROMIUM=1` uses Playwright's Chromium (`npx playwright install chromium` first).

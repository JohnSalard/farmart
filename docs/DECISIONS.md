# Design decisions

Moved out of `AGENTS.md` so the always-loaded file stays short. These were deliberate choices: don't undo them without asking the user. Each decision lists what changed and why; later decisions can supersede parts of earlier ones, and say so.

1. **Pure CSS → Tailwind.**
   - `globals.css` used to hold `:root` color variables, a `prefers-color-scheme: dark` swap and `body` rules.
   - They were moved to utility classes on `<body>`. The dark swap was then dropped, because no component had `dark:` styles and DESIGN.md defines a white canvas.
2. **DESIGN.md made lint-clean.** It went from 3 errors and 45 warnings to 0.
   - Unsupported sub-tokens (`borderColor`, `shadow`, `ringColor`, `margin`, …) and the undefined `{elevation.lift}` reference were moved out of the YAML into the prose.
   - Orphaned colors got real component references (`page-band`, `product-card-name`, `brand-card-hover`, `promo-panel-headline`, …).
   - Contrast failures were fixed in the code too, not only in the doc: `sale` red-500 → red-600, a new `error-text` token (red-700), and slider arrows, dialog close and segmented control moved from zinc-500 → zinc-600.
3. **`/design` renders the real components.**
   - Inline copies of the hero, promo, category tile, brand card, search bar, count badge and logo were turned into shared components that both the pages and `/design` use.
   - A script check confirmed that every YAML component key is labelled on `/design`.
4. **Pages follow the system.**
   - Off-token classes were removed: `text-zinc-700` became `text-zinc-800`, and `text-[9px]` became `text-[10px]`.
   - The repeated header band became `PageHeader`, and the detail page's 15% OFF card became `PromoPanel`.
5. **Pages became composition only.**
   - Page markup was extracted into reusable components (`PageShell`, `Container`, `ProductGrid`, `ProductShelf`, `ProductInfo`, `ProductDetailTabs`, `ProductFormPage`, …).
   - Inline page data moved to `catalog.ts`.
   - `/design` was split into `tokens.ts` plus one component per section.
6. **Remaining accessibility and 404 issues closed.**
   - `subtle` went from zinc-400 to zinc-500, and every zinc-400 text class moved to zinc-500.
   - `promo` went from orange-500 to orange-700.
   - `proxy.ts` and a design-system `app/not-found.tsx` make unknown slugs return a real 404.
7. **Storybook added.**
   - The generated example stories were replaced with real stories, one file per DESIGN.md group. There are now 53 stories, including `Layout/PageHeader → Utility` for `UtilityPage` and `Commerce/Cart` (`CartLine`, `CartSummary` on `sampleCart`), and 10 docs pages. `WishlistButton`, `HeaderBadges` and the API-backed views have no stories, because they need the API.
   - Tailwind is wired in through `@tailwindcss/vite`, and telemetry is off.
8. **`/overview` UI flow map added** with React Flow.
   - It first covered 8 screens. After decision 9 it covers 12 screens (11 routes plus the 404), 41 prerendered URLs and 42 cross-page links, plus 2 same-page links that are listed only in the table. `SiteHeader` is drawn as one shared node.
   - Nodes were first info cards. They became live iframe previews of the real pages at the user's request. Summary, file and link counts moved to the tables below the graph.
   - Breadcrumb and utility-exit edges are hidden by default because they clutter the graph. A checkbox panel toggles each link kind.

9. **Known gaps from the `/overview` mapping closed.**
   - Every `href="#"` now goes to a real route.
   - The template nav was cut down to real destinations. "Blog", the duplicate "Shop" and the ▼ carets were dropped.
   - `SearchBar` submits to `/products`.
   - Brand cards, hero banners, shelf tabs and the dialog's "View Cart" all lead somewhere real.
   - 4 `UtilityPage` routes were added.
   - `/overview` draws `SiteHeader` as one shared node instead of 10 per-page edges.

10. **Impeccable skill installed and audit applied.**
   - Installed with `npx impeccable install --providers=claude --project --no-hooks`. This puts the skill in `.claude/skills/impeccable`, the `impeccable-*` subagents in `.claude/agents`, and the engine binary in `~/.impeccable/bin/`. `.claude/**` is eslint-ignored.
   - Use it as `/impeccable <command> [target]`, e.g. `audit`, `critique` or `polish`. Run `impeccable context` once per session first. The design hook was left **off** on purpose (`/impeccable hooks on` enables it), so run `impeccable detect` by hand after UI edits.
   - Impeccable collects usage telemetry by default (`impeccable telemetry off` disables it). Its `audit-storage write` step uploads reports to Impeccable's service, so it is skipped unless the user asks.
   - There is no PRODUCT.md yet (`/impeccable init` would create it). `/impeccable doctor` reports a stale-context finding for the missing hook.
   - Audit fixes:
     - Global focus ring and selection color.
     - Mobile search row and a scrolling nav. The nav used to be hidden below `lg`, and search below `md`.
     - Placeholder and hero copy contrast.
     - `micro`/`eyebrow` 10 → 11px.
     - A missing `h2` on `/products`.
     - Hero art moved so it no longer covers the copy on mobile.
     - Product description capped at `max-w-prose` (narrowed to `max-w-[52ch]` in decision 11, since `max-w-prose` still gave ~93 characters per line).
   - Accepted detector findings: `overused-font`, because Geist is the pinned brand face, and `tiny-text` on 11px `caption`/`field-hint` text, because DESIGN.md's compact scale is deliberate.

11. **Impeccable critique of `/` (22/40) fixed in full.** The critique snapshot is not saved, because it was run as the "fix everything" request.
   - Data:
     - The "Brand Name" placeholder was replaced with real-sounding brands.
     - Every "Save N%" now has an `oldPrice`.
     - Emoji now match product names.
     - Categories read "Wine & Spirits", "Coffee & Tea" and "Milk & Dairy".
     - `shelfTabs` is derived and lists only categories that have stock.
     - New helpers: `bestDealPercent` and `unitPrice` (shown on cards and detail).
   - Honesty:
     - The add-to-cart dialog says "Added to your cart (demo)" and that the cart isn't saved.
     - `SignUpPromo` asks for a single labelled email. On submit, a dialog says nothing is sent or stored.
     - The red midnight-reset `Countdown` became a static `DealNote`.
     - The inert wishlist hearts and the detail "Wishlist" button were removed.
     - `SliderArrows` and the hero's ‹ › were removed. `slider-arrow` is now `pagination-arrow`.
   - Home:
     - The h1 states the store's promise.
     - The accent card reads "This week's deals".
     - A `PerksList layout="strip"` sits under the hero.
     - Top Saver comes before categories and brands.
     - No category tile is marked current.
     - "All deals" goes to `?sale=1`.
     - Shelves are "Best Sellers" and "New This Week".
     - Categories and brands become swipe rows below `sm`.
   - Cards and detail:
     - Every `ProductCard` has "Add To Cart" (`AddToCart variant="quick"`).
     - Stepper buttons are 32px.
     - `StockProgress` shows units left in zinc, turning red ("Only N left") at 25% or less.
     - `Stars` is a `role="img"`.
     - Mobile product detail has a fixed `BuyBar`.
   - Chrome:
     - New `SiteFooter` on every `PageShell`; `/overview` draws it with the shared header node.
     - The phone number reads "(800) 332-6566".
     - The search scope reads "All".
     - "+ Add product" is a secondary button.
   - Follow-up (approved by the user): "Demos" and "Pages" left the shopper nav. They are now "Design system" and "UI flow map" in a "Behind the demo" footer column. This supersedes that part of decision 9.

12. **Every page on the real API.** Asked for by the user; their choices: "Server Action + token" for admin writes, and the wishlist button back on product detail.
   - Every spec operation is implemented, and `proxy.ts` checks slugs against the DB.
   - Product detail, edit and new read the DB (cached, tag-invalidated). The form saves through `saveProduct`.
   - Cart, wishlist and recently viewed are per-browser guest sessions with live header badges. The add-to-cart dialog lost "(demo)" and shows the real count and total, or the refusal ("Only 10 left").
   - `WishlistButton` ("♡ Save" / "♥ Saved") returned on product detail, below Add To Cart. This supersedes the wishlist part of decision 11. Its heart is ink, not red, because red stays reserved.
   - New composites `CartLine`, `CartSummary`, `CartView`, `ProductCollectionView`, `AccountView`, `HeaderBadges` and `RecordView`, listed in DESIGN.md's composition table. Specimens are on `/design` and stories in `Commerce/Cart`.
   - SKUs drop the trailing dash of a 6-character slug prefix (`FM-BLOOD-1235`).

13. **Onboarding skill.** Asked for by the user, so an agent can bring the project back up from scratch with its starter data.
   - `/onboard` (`.agents/skills/onboard`, symlinked into `.claude/skills/` for Claude Code), `npm run setup` (`scripts/setup.mjs`) and `npm run db:seed` (`scripts/seed-db.mjs`).
   - A separate `seed-data` skill was folded into `onboard` at the user's request: keep a single skill.
   - The seed was `catalog.ts` through the server's own `ensureDatabase`; decision 15 moved it to `seed/`, and the script still builds the schema with the same `ensureDatabase`, so it and the app can't disagree.
   - Verified from a clean copy (no `node_modules`, `.next` or DB), and from a deleted DB.

14. **Database diagram became a real page.** Asked for by the user: `public/mermaid.html` (a standalone, hand-styled HTML file) is now `/database`, built from design-system components.
   - Introspection moved from `scripts/export-erd.mjs` to `app/_lib/db/erd.ts`, shared by the page and `npm run erd`. The script now writes only `DATABASE.md`.
   - Mermaid comes from the `mermaid` npm package (lazy import in a client component), not jsDelivr, so the page works offline. `/mermaid.html` no longer exists.
   - With the file gone, `SiteFooter` and `FlowTables` no longer need a plain-`<a>` branch for `.html` links; every dev-tool link is a `<Link>`.
   - No new design-system component was added, so DESIGN.md and `/design` are unchanged.
   - The `/db-diagram` skill (`.agents/skills/db-diagram`, also reachable as `.claude/skills/db-diagram` through a symlink) gives the schema overview and runs the update steps. Asked for by the user, together with the rule that every schema change must update the diagram.
15. **Seed data left the app.** Asked for by the user: no seed in the app's code, and the data lives outside `app/`. Their choices: move the product data out and keep the type and helpers, and an empty database must still run and show empty states. It first went into the `onboard` skill, then at their request to a top-level `seed/` folder next to `app/`.
   - Data is `seed/catalog.json`; `seed/seed.ts` has `seedDatabase`. The `onboard` skill only documents and runs it (decision 13's "single skill" still holds). `ensureDatabase` creates the schema and the six `store_settings` rows only; those are app config.
   - `catalog.ts` lost its data. `/design`, Storybook and the OpenAPI examples use the small fixtures in `samples.ts`, passed to components as props (they no longer default to catalog data).
   - Tests seed each in-memory database from `seed/` in `tests/setup.ts`.
   - An empty database is supported: home shows an empty state, known shelves answer 200 with no items, and `productStaticParams` (`_lib/data.ts`) prerenders one placeholder slug because Cache Components rejects an empty `generateStaticParams`.
   - After `npm run db:reset`, a deleted file, or a dev-server restart on a new file, the database is empty until `npm run db:seed`. This is by design, not a bug: check with `npm run db:seed -- --check` before assuming data was lost.

16. **Instructions split into `AGENTS.md`, skills and `docs/`.** Asked for by the user, so the always-loaded file stays short and works for any agent, not only Claude Code.
   - `AGENTS.md` is the single instructions file (393 → about 240 lines). `CLAUDE.md` is only `@AGENTS.md`, so nothing is duplicated.
   - The decision history moved to `docs/DECISIONS.md`; `AGENTS.md` keeps the headlines and the rule not to undo them without asking.
   - Skills moved to `.agents/skills/`, with a symlink per skill in `.claude/skills/` for Claude Code. `impeccable` stays in `.claude/skills/` because its installer owns it.
   - Topic rules became skills: `design-system` (DESIGN.md linter rules, `/design`, Storybook), `api-spec` (OpenAPI contract, `/docs`), `overview-map` (`/overview` flow map), `testing` (Vitest setup, helpers, report), `backend` (database, query layer, API handlers, session, caching). `onboard` and `db-diagram` absorbed the getting-started and database-document details. `AGENTS.md` keeps a one-paragraph rule and a pointer for each.
   - Not moved: the headless-Chrome screenshot recipe and the "test against a throwaway database" rules stay under Commands (a possible `verify-ui` skill later).

17. **Free-delivery upsell.** The user asked for a feature that raises revenue and chose basket size over building checkout first.
   - `delivery-progress` in `CartSummary` and the "Added to your cart" dialog; up to four suggestions on `/cart` (`GET /api/v1/cart/suggestions`).
   - Rule: in stock and not in the cart; products that close the gap on their own first (cheapest first), then the closest to it.
   - Real store data only: no fake urgency, countdowns or unredeemable discounts.
   - Not done on purpose: checkout, click tracking (it would need a schema change) and changing the $50 threshold.
   - Adding a suggestion shows no success dialog, because its card leaves the list and would take the dialog with it.

18. **Playwright E2E regression tests.** The user asked for end-to-end tests that cover the project's regressions.
   - `npm run test:e2e` runs `e2e/` against a production build, because the bugs it guards (pages kept hidden by `cacheComponents`, static generation of new products, real 404s) don't all show under `next dev`.
   - Its own database (`data/e2e.db`), one worker, the installed Google Chrome so nothing is downloaded.
   - One test per fixed bug, checked by putting the bug back in a copy of the project and watching the test fail.
   - Not covered by the browser: the new-session quota (`tests/unit/http.test.ts`) and production refusing form writes (`tests/integration/`).
   - The build shares `.next/` with `npm run build`; a separate `distDir` was not used, to keep `tsconfig.json` unchanged.

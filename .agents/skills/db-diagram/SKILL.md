---
name: db-diagram
description: Show and keep up to date the Farmart Grocery database diagram (ER diagram and table reference). Gives an overview of the SQLite schema (tables, groups, relationships), regenerates DATABASE.md, and checks the /database page. Use when asked for a database overview, ER diagram, schema map or "what tables do we have", and ALWAYS after any change to the DDL, SCHEMA_DOCS or SCHEMA_VERSION in app/_lib/db/schema.ts, or to LOGICAL_LINKS in app/_lib/db/erd.ts.
user-invocable: true
argument-hint: "[overview | update | check]"
---

# db-diagram: the database at a glance, and kept in sync

Three things show the same schema, all read from the real DDL (`app/_lib/db/erd.ts`, `buildErd()`), so they can't drift from the tables the app creates:

| Where | What | Updated by |
| --- | --- | --- |
| `/database` | ER diagram (Mermaid) + one card per table | Automatically: the page reads the DDL on every build |
| `DATABASE.md` | Mermaid `erDiagram` + relationship and per-table tables | `npm run erd` (**generated, never hand-edited**) |
| `SCHEMA_DOCS` in `app/_lib/db/schema.ts` | Human descriptions of every table and column | By hand, next to the DDL |

Arguments: `overview` (default) = step 1 only; `update` = steps 2-4; `check` = `npm run erd -- --check` and report.

## 1. Overview (read-only)

Run `npm run erd -- --check` first; if it reports stale or missing docs, tell the user and offer `update`.
Then summarise from `DATABASE.md` (don't paste the whole file):
- Table count, column count, foreign key count, `SCHEMA_VERSION` (the script's summary line gives these when you run `npm run erd`).
- The tables by group (Store, Catalog, Guest session, …), one line each: what it holds.
- The relationships: which tables hang off `products` and `sessions`, the cascade rules, and the value-matched link (`brand_offers.product_brand = products.brand`, `LOGICAL_LINKS`).
- Where to look: `/database` for the picture (dev server or `next start`), `DATABASE.md` for the text.

## 2. Update after a schema change

1. Edit the DDL and bump `SCHEMA_VERSION` if needed (a bump drops and re-creates every database; ask before relying on that).
2. Add or fix the entry in `SCHEMA_DOCS` for each new, renamed or removed table and column. `npm run erd` fails with a list of what is missing.
3. A relationship that isn't a declared foreign key goes in `LOGICAL_LINKS` (`app/_lib/db/erd.ts`).
4. `npm run erd` rewrites `DATABASE.md`; then `npm run erd -- --check` must say it is up to date.
5. Update the hand-copied seed snapshot in `.agents/skills/onboard/SKILL.md` if rows per table changed, and the table list in `AGENTS.md`'s Backend section if tables were added or removed.

## 3. Verify the page

`/database` is static and reads no database file. After `npm run build` (use `FARMART_DB=<scratchpad>/test.db`) it must show as `○`. To look at it, run `next start -p <port>` and screenshot with headless Chrome using its own `--user-data-dir` (without it Chrome reuses the user's profile and shoots the New Tab page):

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir=<scratchpad>/chrome-prof \
  --hide-scrollbars --window-size=1440,1500 --virtual-time-budget=20000 --screenshot=<scratchpad>/db.png http://localhost:<port>/database
```

Check that every table appears in the diagram and as a card, and that new foreign keys are drawn. Stop only the server you started.

## 4. Report

Say what changed (tables, columns, relationships), that `DATABASE.md` is regenerated and `--check` passes, and whether the page was looked at. If the page was not checked, say so.

## Diagram conventions and the page

- Solid line: identifying relationship (the FK is part of the child's PK). Dashed line: non-identifying. Parent `|o`: the FK is nullable.
- `LOGICAL_LINKS` in `erd.ts` adds value-matched links that aren't declared FKs (`brand_offers.product_brand = products.brand`).
- `npm run erd` is `scripts/export-erd.mjs`: it writes `DATABASE.md` (a Mermaid `erDiagram` block plus relationship and per-table reference tables).
- `/database` (`app/database/page.tsx`) is a normal page: `PageHeader` + `Container`, a client `ErDiagram` that lazy-imports the `mermaid` npm package and renders the diagram with zoom/fit buttons, the Mermaid source in a `<details>`, and a server-rendered `TableReference` card per table. It is linked from the footer's "Behind the demo" column ("Database schema") and is an `/overview` node.

## Rules
- Never edit `DATABASE.md` by hand; never hard-code tables in `/database`. Both come from `buildErd()`.
- `erd.ts` is imported by a script run with Node type stripping: no enums, parameter properties or other non-erasable TypeScript.
- The DDL, `SCHEMA_DOCS`, `DATABASE.md` and `/database` change **together**, in the same change.

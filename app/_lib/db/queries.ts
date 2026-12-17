/**
 * Read queries behind the home page and product search. Every function returns the response shape that
 * `app/docs/openapi.ts` defines, so route handlers and server components can hand results straight through.
 * Synchronous (node:sqlite): callers in Next.js must run at request time (see `app/_lib/data.ts`).
 */
import type { SQLInputValue } from "node:sqlite";
import { unitPrice } from "../../data/catalog";
import type {
  BrandOfferDto,
  CategoryDto,
  FacetDto,
  HomeFeedDto,
  ProductDto,
  ProductPageDto,
  ProductQuery,
  ShelfDto,
  ShelfId,
  SortKey,
  StoreInfoDto,
} from "../api/types";
import { db } from "./client";

export type ProductRow = {
  slug: string;
  name: string;
  brand: string;
  category: string;
  emoji: string;
  tile: string;
  price_cents: number;
  old_price_cents: number | null;
  rating: number;
  review_count: number;
  unit: string | null;
  stock_total: number | null;
  stock_sold: number | null;
};

export const PRODUCT_COLUMNS = `p.slug, p.name, p.brand, p.category, p.emoji, p.tile, p.price_cents, p.old_price_cents,
  p.rating, p.review_count, p.unit, p.stock_total, p.stock_sold`;

export const dollars = (cents: number) => cents / 100;

/** node:sqlite returns null-prototype rows; React only serializes plain objects to Client Components. */
export const plain = <T,>(rows: unknown[]) => rows.map((r) => ({ ...(r as object) })) as T[];

export function toProduct(r: ProductRow): ProductDto {
  const price = dollars(r.price_cents);
  const stock =
    r.stock_total !== null
      ? (() => {
          const sold = r.stock_sold ?? 0;
          const left = Math.max(0, r.stock_total - sold);
          return { total: r.stock_total, sold, left, low: r.stock_total === 0 || left / r.stock_total <= 0.25 };
        })()
      : null;
  return {
    slug: r.slug,
    name: r.name,
    brand: r.brand,
    category: r.category,
    emoji: r.emoji,
    tile: r.tile,
    price,
    oldPrice: r.old_price_cents !== null ? dollars(r.old_price_cents) : null,
    discountPercent: r.old_price_cents !== null ? Math.round((1 - r.price_cents / r.old_price_cents) * 100) : null,
    rating: r.rating,
    reviewCount: r.review_count,
    unit: r.unit,
    unitPrice: unitPrice({ price, unit: r.unit ?? undefined }) ?? null,
    stock,
  };
}

/* ---------- Store ---------- */

/** The next local midnight, when deal prices refresh, as an ISO date-time with the server's UTC offset. */
function nextMidnight(now = new Date()) {
  const d = new Date(now);
  d.setHours(24, 0, 0, 0);
  const off = -d.getTimezoneOffset();
  const pad = (n: number) => String(Math.trunc(Math.abs(n))).padStart(2, "0");
  const local = new Date(d.getTime() + off * 60_000).toISOString().slice(0, 19);
  return `${local}${off >= 0 ? "+" : "-"}${pad(off / 60)}:${pad(off % 60)}`;
}

export function storeSettings(): Record<string, string> {
  return Object.fromEntries(
    (db().prepare("SELECT key, value FROM store_settings").all() as { key: string; value: string }[]).map((r) => [r.key, r.value]),
  );
}

export function getStore(): StoreInfoDto {
  const settings = storeSettings();
  const perks = plain<StoreInfoDto["perks"][number]>(db().prepare("SELECT icon, title, body FROM perks ORDER BY position").all());
  const { best } = db()
    .prepare("SELECT coalesce(max(round((1.0 - price_cents * 1.0 / old_price_cents) * 100)), 0) AS best FROM products WHERE old_price_cents IS NOT NULL")
    .get() as { best: number };
  return {
    name: settings.name,
    phone: settings.phone,
    supportHours: settings.supportHours,
    freeDeliveryThreshold: Number(settings.freeDeliveryThreshold),
    sameDayCutoff: settings.sameDayCutoff,
    perks,
    deals: { bestDealPercent: best, refreshesAt: nextMidnight() },
  };
}

/* ---------- Categories & brands ---------- */

export function listCategories(): CategoryDto[] {
  return plain<CategoryDto>(
    db()
      .prepare(
        `SELECT c.name, c.icon, count(p.id) AS productCount
         FROM categories c LEFT JOIN products p ON p.category = c.name
         GROUP BY c.name ORDER BY c.position`,
      )
      .all(),
  );
}

export function categoryNames(): string[] {
  return (db().prepare("SELECT name FROM categories ORDER BY position").all() as { name: string }[]).map((r) => r.name);
}

export function listFeaturedBrands(): BrandOfferDto[] {
  return plain<BrandOfferDto>(
    db().prepare("SELECT brand, title, emoji, tile, category, product_brand AS productBrand FROM brand_offers ORDER BY position").all(),
  );
}

/* ---------- Shelves & home ---------- */

/** Categories that have products, in display order: the shelf's inline filter links. */
function stockedCategories(): string[] {
  return listCategories()
    .filter((c) => c.productCount > 0)
    .map((c) => c.name);
}

const DEFAULT_SHELF_TITLES: Record<ShelfId, string> = { "top-saver": "Top Saver Today", "best-sellers": "Best Sellers", "new-this-week": "New This Week" };
const isShelfId = (id: string): id is ShelfId => id in DEFAULT_SHELF_TITLES;

export function getShelf(id: ShelfId | string, links = stockedCategories()): ShelfDto | null {
  const stored = db().prepare("SELECT id, title FROM shelves WHERE id = ?").get(id) as { id: ShelfId; title: string } | undefined;
  // A database without starter data has no shelf rows; the three known shelves then answer empty, not 404.
  const shelf = stored ?? (isShelfId(id) ? { id, title: DEFAULT_SHELF_TITLES[id] } : undefined);
  if (!shelf) return null;
  const rows = db()
    .prepare(`SELECT ${PRODUCT_COLUMNS} FROM shelf_items s JOIN products p ON p.id = s.product_id WHERE s.shelf_id = ? ORDER BY s.position`)
    .all(id) as ProductRow[];
  return { ...shelf, items: rows.map(toProduct), categoryLinks: links };
}

export function getHomeFeed(): HomeFeedDto {
  const links = stockedCategories();
  return {
    store: getStore(),
    topSaver: getShelf("top-saver", links)!,
    categories: listCategories(),
    featuredBrands: listFeaturedBrands(),
    bestSellers: getShelf("best-sellers", links)!,
    newThisWeek: getShelf("new-this-week", links)!,
  };
}

/* ---------- Product search ---------- */

const ORDER_BY: Record<SortKey, string> = {
  featured: "p.position",
  "price-asc": "p.price_cents ASC, p.position",
  "price-desc": "p.price_cents DESC, p.position",
  rating: "p.rating DESC, p.review_count DESC, p.position",
  name: "p.name COLLATE NOCASE ASC",
};

type Dimension = "q" | "category" | "brand" | "sale" | "price" | "rating";
type Clause = { dim: Dimension; sql: string; params: SQLInputValue[] };

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);
const placeholders = (n: number) => Array.from({ length: n }, () => "?").join(", ");

/** One WHERE clause per active filter, tagged by dimension so facets can drop their own. */
function clauses(q: ProductQuery): Clause[] {
  const out: Clause[] = [];
  if (q.q) out.push({ dim: "q", sql: "(p.name || ' ' || p.brand) LIKE ? ESCAPE '\\'", params: [`%${escapeLike(q.q)}%`] });
  if (q.categories.length) out.push({ dim: "category", sql: `p.category IN (${placeholders(q.categories.length)})`, params: q.categories });
  if (q.brands.length) out.push({ dim: "brand", sql: `p.brand IN (${placeholders(q.brands.length)})`, params: q.brands });
  if (q.sale) out.push({ dim: "sale", sql: "p.old_price_cents IS NOT NULL", params: [] });
  if (q.minPrice !== null) out.push({ dim: "price", sql: "p.price_cents >= ?", params: [Math.round(q.minPrice * 100)] });
  if (q.maxPrice !== null) out.push({ dim: "price", sql: "p.price_cents <= ?", params: [Math.round(q.maxPrice * 100)] });
  if (q.minRating > 0) out.push({ dim: "rating", sql: "p.rating >= ?", params: [q.minRating] });
  return out;
}

function where(cs: Clause[], except?: Dimension, keyword = "WHERE") {
  const kept = cs.filter((c) => c.dim !== except);
  return { sql: kept.length ? `${keyword} ${kept.map((c) => c.sql).join(" AND ")}` : "", params: kept.flatMap((c) => c.params) };
}

/**
 * `GET /products`. Filters combine with AND; repeated `category`/`brand` values combine with OR.
 * Facet counts are disjunctive: each facet applies every filter except its own, so the sidebar shows how many
 * results ticking another box would add.
 */
export function searchProducts(q: ProductQuery): ProductPageDto {
  const cs = clauses(q);
  const all = where(cs);

  const { total } = db().prepare(`SELECT count(*) AS total FROM products p ${all.sql}`).get(...all.params) as { total: number };
  const rows = db()
    .prepare(`SELECT ${PRODUCT_COLUMNS} FROM products p ${all.sql} ORDER BY ${ORDER_BY[q.sort]} LIMIT ? OFFSET ?`)
    .all(...all.params, q.pageSize, (q.page - 1) * q.pageSize) as ProductRow[];

  const cat = where(cs, "category", "AND");
  const categories = plain<FacetDto>(db()
    .prepare(
      `SELECT c.name AS value, count(p.id) AS count FROM categories c
       LEFT JOIN products p ON p.category = c.name ${cat.sql} GROUP BY c.name ORDER BY c.position`,
    )
    .all(...cat.params));

  const br = where(cs, "brand", "AND");
  const brands = plain<FacetDto>(db()
    .prepare(
      `SELECT b.brand AS value, count(p.id) AS count FROM (SELECT DISTINCT brand FROM products) b
       LEFT JOIN products p ON p.brand = b.brand ${br.sql} GROUP BY b.brand ORDER BY b.brand`,
    )
    .all(...br.params));

  const sale = where([...cs.filter((c) => c.dim !== "sale"), { dim: "sale", sql: "p.old_price_cents IS NOT NULL", params: [] }]);
  const { onSale } = db().prepare(`SELECT count(*) AS onSale FROM products p ${sale.sql}`).get(...sale.params) as { onSale: number };

  return {
    items: rows.map(toProduct),
    total,
    page: q.page,
    pageSize: q.pageSize,
    pages: Math.ceil(total / q.pageSize),
    facets: { categories, brands, onSale },
  };
}

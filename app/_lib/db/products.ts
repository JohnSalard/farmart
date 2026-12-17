/**
 * Product detail, related products, reviews and the admin writes (`POST`/`PUT /products`).
 * Writes return a discriminated result instead of throwing, so both the Route Handlers (→ HTTP status) and the
 * `saveProduct` Server Action (→ form errors) can map it.
 */
import { productSlug } from "../../data/catalog";
import type { ProductDetailDto, ProductDto, ProductInputDto, ReviewListDto } from "../api/types";
import { db } from "./client";
import { PRODUCT_COLUMNS, plain, toProduct, type ProductRow } from "./queries";

type DetailRow = ProductRow & { id: number; description: string | null; storage: string | null };

const DEFAULT_STORAGE = "Keep in a cool, dry place. Once opened, consume within 3 days.";

function detailRow(slug: string) {
  return db().prepare(`SELECT p.id, ${PRODUCT_COLUMNS}, p.description, p.storage FROM products p WHERE p.slug = ?`).get(slug) as DetailRow | undefined;
}

function toDetail(r: DetailRow): ProductDetailDto {
  const p = toProduct(r);
  return {
    ...p,
    sku: `FM-${p.slug.slice(0, 6).replace(/-+$/, "").toUpperCase()}-${r.price_cents}`,
    // Products seeded from the old static catalog have no copy of their own yet; this is the text the page always showed.
    description:
      r.description ||
      `${p.name} from ${p.brand} is picked and packed the same day it ships, so it reaches your door at its best. ` +
        `A shopper favourite in our ${p.category} aisle, rated ${p.rating} out of 5 by ${p.reviewCount} ${p.reviewCount === 1 ? "customer" : "customers"}.`,
    storage: r.storage || DEFAULT_STORAGE,
  };
}

export function getProductDetail(slug: string): ProductDetailDto | null {
  const r = detailRow(slug);
  return r ? toDetail(r) : null;
}

export function productExists(slug: string): boolean {
  return db().prepare("SELECT 1 FROM products WHERE slug = ?").get(slug) !== undefined;
}

export function listProductSlugs(): string[] {
  return (db().prepare("SELECT slug FROM products ORDER BY position").all() as { slug: string }[]).map((r) => r.slug);
}

export function listBrandNames(): string[] {
  return (db().prepare("SELECT DISTINCT brand FROM products ORDER BY brand").all() as { brand: string }[]).map((r) => r.brand);
}

/** Same category first, then the rest of the catalog, never the product itself. `null` for an unknown slug. */
export function listRelatedProducts(slug: string, limit = 6): ProductDto[] | null {
  const self = db().prepare("SELECT id, category FROM products WHERE slug = ?").get(slug) as { id: number; category: string } | undefined;
  if (!self) return null;
  const rows = db()
    .prepare(`SELECT ${PRODUCT_COLUMNS} FROM products p WHERE p.id <> ? ORDER BY (p.category = ?) DESC, p.position LIMIT ?`)
    .all(self.id, self.category, limit) as ProductRow[];
  return rows.map(toProduct);
}

export function listReviews(slug: string): ReviewListDto | null {
  const p = db().prepare("SELECT id, rating, review_count FROM products WHERE slug = ?").get(slug) as
    | { id: number; rating: number; review_count: number }
    | undefined;
  if (!p) return null;
  const items = plain<ReviewListDto["items"][number]>(
    db().prepare("SELECT author, rating, text, created_at AS createdAt FROM reviews WHERE product_id = ? ORDER BY created_at DESC").all(p.id),
  );
  return { average: p.rating, count: p.review_count, items };
}

/* ---------- Admin writes ---------- */

export type WriteResult =
  | { ok: true; product: ProductDetailDto }
  | { ok: false; reason: "not-found" }
  | { ok: false; reason: "slug-conflict"; detail: string };

const cents = (n: number) => Math.round(n * 100);

function slugConflict(name: string, exceptId?: number): WriteResult | null {
  const slug = productSlug({ name });
  if (!slug || slug === "new") return { ok: false, reason: "slug-conflict", detail: `"${name}" can't be used as a product name: its URL would be /products/${slug || "(empty)"}.` };
  const clash = db().prepare("SELECT id, name FROM products WHERE (slug = ? OR name = ?) AND id IS NOT ?").get(slug, name, exceptId ?? null) as
    | { id: number; name: string }
    | undefined;
  return clash ? { ok: false, reason: "slug-conflict", detail: `"${clash.name}" already exists (slug \`${slug}\`). Product names must be unique.` } : null;
}

export function createProduct(input: ProductInputDto): WriteResult {
  const conflict = slugConflict(input.name);
  if (conflict) return conflict;
  const slug = productSlug(input);
  db()
    .prepare(
      `INSERT INTO products (slug, name, brand, category, emoji, tile, price_cents, old_price_cents, unit, stock_total, stock_sold, description, position)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, (SELECT coalesce(max(position), -1) + 1 FROM products))`,
    )
    .run(
      slug, input.name, input.brand, input.category, input.emoji, input.tile, cents(input.price),
      input.oldPrice === null ? null : cents(input.oldPrice), input.unit, input.stock, input.stock === null ? null : 0, input.description || null,
    );
  return { ok: true, product: getProductDetail(slug)! };
}

/** Replaces every editable field. Units already sold are kept (capped at the new stock). Renaming changes the slug. */
export function updateProduct(slug: string, input: ProductInputDto): WriteResult {
  const current = db().prepare("SELECT id, stock_sold FROM products WHERE slug = ?").get(slug) as { id: number; stock_sold: number | null } | undefined;
  if (!current) return { ok: false, reason: "not-found" };
  const conflict = slugConflict(input.name, current.id);
  if (conflict) return conflict;
  const newSlug = productSlug(input);
  db()
    .prepare(
      `UPDATE products SET slug = ?, name = ?, brand = ?, category = ?, emoji = ?, tile = ?, price_cents = ?, old_price_cents = ?,
         unit = ?, stock_total = ?, stock_sold = ?, description = ? WHERE id = ?`,
    )
    .run(
      newSlug, input.name, input.brand, input.category, input.emoji, input.tile, cents(input.price),
      input.oldPrice === null ? null : cents(input.oldPrice), input.unit, input.stock,
      input.stock === null ? null : Math.min(current.stock_sold ?? 0, input.stock), input.description || null, current.id,
    );
  return { ok: true, product: getProductDetail(newSlug)! };
}

/** The stored, editable fields (no generated copy), to pre-fill `/products/{slug}/edit`. */
export function getProductInput(slug: string): ProductInputDto | null {
  const r = detailRow(slug);
  if (!r) return null;
  return {
    name: r.name,
    brand: r.brand,
    category: r.category,
    price: r.price_cents / 100,
    oldPrice: r.old_price_cents === null ? null : r.old_price_cents / 100,
    unit: r.unit,
    stock: r.stock_total,
    emoji: r.emoji,
    tile: r.tile,
    description: r.description ?? "",
  };
}

import { readFileSync } from "node:fs";
import type { DatabaseSync } from "node:sqlite";

/**
 * The starter data for the Farmart database. The data itself is `catalog.json` next to this file; the app has
 * no seed of its own, so a new database holds only the schema and the store settings until this runs
 * (`npm run db:seed`, `/onboard`, or `seedDatabase` from the tests).
 *
 * Keep it to syntax Node's type stripping accepts: `scripts/seed-db.mjs` imports this file directly.
 */

export type SeedProduct = {
  brand: string;
  name: string;
  emoji: string;
  bg: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  unit?: string;
  sold?: number;
  stock?: number;
  category: string;
};

export type SeedData = {
  perks: { icon: string; title: string; body: string }[];
  categories: { name: string; icon: string }[];
  brandOffers: { brand: string; title: string; emoji: string; bg: string; category?: string; productBrand?: string }[];
  products: SeedProduct[];
  shelves: { id: string; title: string; products: string[] }[];
  sampleReviews: { who: string; rating: number; text: string }[];
};

export const SEED_FILE = new URL("./catalog.json", import.meta.url);

export function loadSeed(): SeedData {
  return JSON.parse(readFileSync(SEED_FILE, "utf8")) as SeedData;
}

/** Same rule the app uses for URLs (`productSlug` in app/data/catalog.ts). */
export function seedSlug(p: { name: string }) {
  return p.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const cents = (dollars: number) => Math.round(dollars * 100);

/**
 * Inserts the starter catalog (perks, categories, products, reviews, shelves, brand offers) in one transaction.
 * Does nothing when the database already has products, so running it twice is safe. Returns whether it seeded.
 */
export function seedDatabase(db: DatabaseSync, data: SeedData = loadSeed()): boolean {
  db.exec("BEGIN IMMEDIATE");
  try {
    const { n } = db.prepare("SELECT count(*) AS n FROM products").get() as { n: number };
    if (n > 0) {
      db.exec("COMMIT");
      return false;
    }

    const perk = db.prepare("INSERT INTO perks (position, icon, title, body) VALUES (?, ?, ?, ?)");
    data.perks.forEach((p, i) => perk.run(i, p.icon, p.title, p.body));

    const category = db.prepare("INSERT INTO categories (name, icon, position) VALUES (?, ?, ?)");
    data.categories.forEach((c, i) => category.run(c.name, c.icon, i));

    const product = db.prepare(`
      INSERT INTO products (slug, name, brand, category, emoji, tile, price_cents, old_price_cents, rating, review_count, unit, stock_total, stock_sold, position)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const ids = new Map<string, number | bigint>();
    data.products.forEach((p, i) => {
      const { lastInsertRowid } = product.run(
        seedSlug(p), p.name, p.brand, p.category, p.emoji, p.bg, cents(p.price), p.oldPrice ? cents(p.oldPrice) : null,
        p.rating, p.reviews, p.unit ?? null, p.stock ?? null, p.stock !== undefined ? (p.sold ?? 0) : null, i,
      );
      ids.set(p.name, lastInsertRowid);
    });

    // Up to two sample reviews per product (never more than its review count). `review_count` stays the
    // headline number; these rows are the ones the Reviews tab lists.
    const review = db.prepare("INSERT INTO reviews (product_id, author, rating, text, created_at) VALUES (?, ?, ?, ?, ?)");
    data.products.forEach((p, i) => {
      data.sampleReviews.slice(0, Math.max(1, Math.min(data.sampleReviews.length, p.reviews))).forEach((r, j) => {
        const day = String(28 - ((i + j * 3) % 27)).padStart(2, "0");
        review.run(ids.get(p.name)!, r.who, r.rating, r.text, `2026-11-${day}T10:${String(j * 7).padStart(2, "0")}:00Z`);
      });
    });

    const shelf = db.prepare("INSERT INTO shelves (id, title, position) VALUES (?, ?, ?)");
    const item = db.prepare("INSERT INTO shelf_items (shelf_id, product_id, position) VALUES (?, ?, ?)");
    data.shelves.forEach((s, i) => {
      shelf.run(s.id, s.title, i);
      s.products.forEach((name, j) => item.run(s.id, ids.get(name)!, j));
    });

    const offer = db.prepare("INSERT INTO brand_offers (position, brand, title, emoji, tile, category, product_brand) VALUES (?, ?, ?, ?, ?, ?, ?)");
    data.brandOffers.forEach((b, i) => offer.run(i, b.brand, b.title, b.emoji, b.bg, b.category ?? null, b.productBrand ?? null));

    db.exec("COMMIT");
    return true;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

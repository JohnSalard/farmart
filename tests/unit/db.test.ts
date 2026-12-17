import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { db } from "../../app/_lib/db/client";
import {
  createProduct,
  getProductDetail,
  getProductInput,
  listBrandNames,
  listProductSlugs,
  listRelatedProducts,
  listReviews,
  productExists,
  updateProduct,
} from "../../app/_lib/db/products";
import { DDL, ensureDatabase, SCHEMA_DOCS, SCHEMA_VERSION } from "../../app/_lib/db/schema";
import {
  addToCart,
  createSession,
  getCart,
  getRecentlyViewed,
  getWishlist,
  recordSignup,
  recordView,
  removeFromCart,
  removeFromWishlist,
  saveToWishlist,
  sessionExists,
  setCartQuantity,
} from "../../app/_lib/db/session";
import { productSlug } from "../../app/data/catalog";
import { seedDatabase } from "../../seed/seed";
import { SLUG, seed, sleep, unitsLeft, validInput } from "../helpers";

const allProducts = seed.products;

describe("schema", () => {
  it("holds every starter product once the seed has run", () => {
    expect(listProductSlugs()).toHaveLength(allProducts.length);
    expect(listProductSlugs()).toContain(productSlug(allProducts[0]));
  });

  it("creates a new database with the schema and store settings but no catalog data", () => {
    const conn = new DatabaseSync(":memory:");
    ensureDatabase(conn);
    const count = (t: string) => (conn.prepare(`SELECT count(*) AS n FROM ${t}`).get() as { n: number }).n;
    for (const t of ["products", "categories", "perks", "shelves", "shelf_items", "reviews", "brand_offers"]) expect(count(t), t).toBe(0);
    expect(count("store_settings")).toBeGreaterThan(0);
    conn.close();
  });

  it("seeds an empty database once and leaves a filled one alone", () => {
    const conn = new DatabaseSync(":memory:");
    conn.exec("PRAGMA foreign_keys = ON;");
    ensureDatabase(conn);
    expect(seedDatabase(conn)).toBe(true);
    expect(seedDatabase(conn)).toBe(false);
    expect((conn.prepare("SELECT count(*) AS n FROM products").get() as { n: number }).n).toBe(allProducts.length);
    conn.close();
  });

  it("is idempotent and rebuilds on a schema version change", () => {
    const conn = new DatabaseSync(":memory:");
    ensureDatabase(conn);
    conn.prepare("INSERT INTO sessions (id) VALUES ('s1')").run();
    ensureDatabase(conn); // same version: keeps data
    expect(conn.prepare("SELECT count(*) AS n FROM sessions").get()).toEqual({ n: 1 });

    conn.exec(`PRAGMA user_version = ${SCHEMA_VERSION - 1}`);
    ensureDatabase(conn); // old version: drop and re-create (the catalog is not re-seeded)
    expect(conn.prepare("SELECT count(*) AS n FROM sessions").get()).toEqual({ n: 0 });
    expect(conn.prepare("PRAGMA user_version").get()).toEqual({ user_version: SCHEMA_VERSION });
    expect((conn.prepare("SELECT count(*) AS n FROM products").get() as { n: number }).n).toBe(0);
    conn.close();
  });

  it("enforces the money, slug and quantity constraints in SQL", () => {
    const conn = new DatabaseSync(":memory:");
    conn.exec(DDL);
    conn.exec("PRAGMA foreign_keys = ON; INSERT INTO categories VALUES ('Fruit', '🍎', 0);");
    const insert = (slug: string, price: number, old: number | null) =>
      conn
        .prepare("INSERT INTO products (slug, name, brand, category, emoji, tile, price_cents, old_price_cents, position) VALUES (?, ?, 'B', 'Fruit', 'e', 't', ?, ?, 0)")
        .run(slug, slug, price, old);
    expect(() => insert("new", 100, null)).toThrow(/CHECK/);
    expect(() => insert("a", 0, null)).toThrow(/CHECK/);
    expect(() => insert("b", 100, 100)).toThrow(/CHECK/);
    expect(() =>
      conn.prepare("INSERT INTO products (slug, name, brand, category, emoji, tile, price_cents, position) VALUES ('c', 'c', 'B', 'Toys', 'e', 't', 1, 0)").run(),
    ).toThrow(/FOREIGN KEY/);
    conn.close();
  });

  it("documents every table and column it creates", () => {
    const conn = new DatabaseSync(":memory:");
    conn.exec(DDL);
    const tables = (conn.prepare("SELECT name FROM sqlite_schema WHERE type = 'table'").all() as { name: string }[]).map((t) => t.name);
    expect(Object.keys(SCHEMA_DOCS).sort()).toEqual([...tables].sort());
    for (const t of tables) {
      const cols = (conn.prepare(`PRAGMA table_info(${t})`).all() as { name: string }[]).map((c) => c.name);
      expect(Object.keys(SCHEMA_DOCS[t].columns).sort(), t).toEqual(cols.sort());
    }
    conn.close();
  });
});

describe("products", () => {
  it("creates a product at the end of the featured order, with tracked stock", () => {
    const result = createProduct(validInput());
    expect(result.ok).toBe(true);
    const p = getProductDetail("honeycrisp-apples")!;
    expect(p).toMatchObject({ name: "Honeycrisp Apples", price: 4.5, oldPrice: 5.5, discountPercent: 18, stock: { total: 60, sold: 0, left: 60, low: false } });
    expect(p.sku).toBe("FM-HONEYC-450");
    expect(listProductSlugs().at(-1)).toBe("honeycrisp-apples");
    expect(productExists("honeycrisp-apples")).toBe(true);
    expect(listBrandNames()).toContain("Sunny Grove");
    expect(getProductInput("honeycrisp-apples")).toEqual(validInput());
  });

  it("stores 'no stock tracking' and an empty description as null", () => {
    createProduct(validInput({ stock: null, oldPrice: null, description: "" }));
    expect(getProductDetail("honeycrisp-apples")).toMatchObject({ stock: null, oldPrice: null, discountPercent: null });
    expect(getProductInput("honeycrisp-apples")).toMatchObject({ stock: null, description: "" });
  });

  it("refuses duplicate names, clashing slugs and the reserved slug 'new'", () => {
    const existing = getProductDetail(SLUG.cookies)!;
    expect(createProduct(validInput({ name: existing.name }))).toMatchObject({ ok: false, reason: "slug-conflict" });
    expect(createProduct(validInput({ name: "Clotted  Cookies!" }))).toMatchObject({ ok: false, reason: "slug-conflict" }); // same slug
    expect(createProduct(validInput({ name: "New" }))).toEqual({
      ok: false,
      reason: "slug-conflict",
      detail: `"New" can't be used as a product name: its URL would be /products/new.`,
    });
    expect(createProduct(validInput({ name: "!!!" }))).toMatchObject({ ok: false, reason: "slug-conflict" });
  });

  it("updates every field, renames the slug and keeps sold units capped at the new stock", () => {
    const before = getProductDetail(SLUG.oranges)!;
    expect(before.stock!.sold).toBeGreaterThan(5);
    const result = updateProduct(SLUG.oranges, validInput({ name: "Blood Oranges 2kg", stock: 5 }));
    expect(result.ok && result.product.slug).toBe("blood-oranges-2kg");
    expect(productExists(SLUG.oranges)).toBe(false);
    expect(getProductDetail("blood-oranges-2kg")!.stock).toEqual({ total: 5, sold: 5, left: 0, low: true });
  });

  it("lets a product keep its own name, but not take another's", () => {
    const own = getProductDetail(SLUG.milk)!;
    expect(updateProduct(SLUG.milk, validInput({ name: own.name })).ok).toBe(true);
    expect(updateProduct(SLUG.milk, validInput({ name: getProductDetail(SLUG.jam)!.name }))).toMatchObject({ ok: false, reason: "slug-conflict" });
    expect(updateProduct("nope", validInput())).toEqual({ ok: false, reason: "not-found" });
  });

  it("lists related products from the same category first, never the product itself", () => {
    const self = getProductDetail(SLUG.oranges)!;
    const related = listRelatedProducts(SLUG.oranges, 12)!;
    expect(related.map((p) => p.slug)).not.toContain(SLUG.oranges);
    const firstOther = related.findIndex((p) => p.category !== self.category);
    if (firstOther !== -1) expect(related.slice(firstOther).every((p) => p.category !== self.category)).toBe(true);
    expect(listRelatedProducts(SLUG.oranges, 2)).toHaveLength(2);
    expect(listRelatedProducts("nope")).toBeNull();
  });

  it("lists reviews newest first with the headline average and count", () => {
    const reviews = listReviews(SLUG.oranges)!;
    const p = getProductDetail(SLUG.oranges)!;
    expect(reviews).toMatchObject({ average: p.rating, count: p.reviewCount });
    const dates = reviews.items.map((r) => r.createdAt);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(listReviews("nope")).toBeNull();
  });
});

describe("guest sessions", () => {
  it("creates unguessable session ids", () => {
    const a = createSession();
    expect(a).toMatch(/^[\w-]{32}$/);
    expect(createSession()).not.toBe(a);
    expect(sessionExists(a)).toBe(true);
    expect(sessionExists("nope")).toBe(false);
    expect(sessionExists(null)).toBe(false);
  });

  it("reads an empty cart, wishlist and history without a session", () => {
    expect(getCart(null)).toEqual({ items: [], itemCount: 0, subtotal: 0, delivery: { freeThreshold: 50, remainingForFree: 50, fee: 0 }, total: 0 });
    expect(getWishlist(null)).toEqual({ items: [], count: 0 });
    expect(getRecentlyViewed(null)).toEqual({ items: [], count: 0 });
  });
});

describe("cart", () => {
  it("adds, accumulates and prices lines, charging delivery under $50", () => {
    const s = createSession();
    addToCart(s, SLUG.oranges, 2);
    const result = addToCart(s, SLUG.oranges, 1);
    expect(result.ok).toBe(true);
    const cart = getCart(s);
    const price = getProductDetail(SLUG.oranges)!.price;
    expect(cart.items).toHaveLength(1);
    expect(cart.items[0]).toMatchObject({ quantity: 3, lineTotal: Math.round(price * 300) / 100 });
    expect(cart.itemCount).toBe(3);
    expect(cart.delivery.fee).toBe(4.99);
    expect(cart.total).toBeCloseTo(cart.subtotal + 4.99, 2);
    expect(cart.delivery.remainingForFree).toBeCloseTo(50 - cart.subtotal, 2);
  });

  it("makes delivery free from $50", () => {
    const s = createSession();
    const price = getProductDetail(SLUG.oranges)!.price;
    addToCart(s, SLUG.oranges, Math.ceil(50 / price));
    expect(getCart(s).delivery).toEqual({ freeThreshold: 50, remainingForFree: 0, fee: 0 });
  });

  it("refuses more than the units left, and unknown products", () => {
    const s = createSession();
    const left = unitsLeft(SLUG.beer);
    expect(addToCart(s, SLUG.beer, left).ok).toBe(true);
    expect(addToCart(s, SLUG.beer, 1)).toMatchObject({ ok: false, reason: "out-of-stock", left });
    expect(setCartQuantity(s, SLUG.beer, left + 1)).toMatchObject({ ok: false, reason: "out-of-stock" });
    expect(addToCart(s, "nope", 1)).toEqual({ ok: false, reason: "not-found" });
  });

  it("sets and removes quantities only for lines in the cart", () => {
    const s = createSession();
    expect(setCartQuantity(s, SLUG.oranges, 2)).toEqual({ ok: false, reason: "not-in-cart" });
    expect(setCartQuantity(null, SLUG.oranges, 2)).toEqual({ ok: false, reason: "not-in-cart" });
    addToCart(s, SLUG.oranges, 1);
    expect(setCartQuantity(s, SLUG.oranges, 4).ok && getCart(s).itemCount).toBe(4);
    expect(removeFromCart(s, SLUG.oranges).ok && getCart(s).itemCount).toBe(0);
    expect(removeFromCart(s, SLUG.oranges)).toEqual({ ok: false, reason: "not-in-cart" });
  });

  it("keeps each session's cart separate", () => {
    const a = createSession();
    const b = createSession();
    addToCart(a, SLUG.oranges, 1);
    expect(getCart(b).items).toEqual([]);
  });
});

describe("wishlist and recently viewed", () => {
  it("saves idempotently, newest first, and removes idempotently", async () => {
    const s = createSession();
    saveToWishlist(s, SLUG.cookies);
    await sleep(3);
    saveToWishlist(s, SLUG.jam);
    expect(saveToWishlist(s, SLUG.cookies)!.items.map((p) => p.slug)).toEqual([SLUG.jam, SLUG.cookies]);
    expect(saveToWishlist(s, "nope")).toBeNull();
    expect(removeFromWishlist(s, SLUG.cookies).count).toBe(1);
    expect(removeFromWishlist(s, SLUG.cookies).count).toBe(1);
    expect(removeFromWishlist(null, SLUG.jam)).toEqual({ items: [], count: 0 });
  });

  it("moves a re-viewed product to the front and keeps the newest 24", async () => {
    const s = createSession();
    expect(recordView(s, SLUG.cookies)).toBe(true);
    await sleep(3);
    recordView(s, SLUG.jam);
    await sleep(3);
    recordView(s, SLUG.cookies);
    expect(getRecentlyViewed(s).items.map((p) => p.slug)).toEqual([SLUG.cookies, SLUG.jam]);
    expect(recordView(s, "nope")).toBe(false);

    // The seed has fewer than 24 products, so add enough to overflow the history.
    for (let i = listProductSlugs().length; i < 26; i++) createProduct(validInput({ name: `Test Apple ${i}` }));
    const slugs = listProductSlugs().slice(0, 26);
    for (const slug of slugs) {
      recordView(s, slug);
      await sleep(2);
    }
    const history = getRecentlyViewed(s);
    expect(history.count).toBe(24);
    expect(history.items[0].slug).toBe(slugs.at(-1));
    const stored = db().prepare("SELECT count(*) AS n FROM recently_viewed WHERE session_id = ?").get(s) as { n: number };
    expect(stored.n).toBe(24); // trimmed in the table, not just in the read
  });
});

describe("signups", () => {
  it("stores one row per address, ignoring case, with a WELCOME15 code", () => {
    recordSignup("Shopper@Example.com");
    recordSignup("shopper@example.com");
    const rows = db().prepare("SELECT email, code FROM signups").all() as { email: string; code: string }[];
    expect(rows).toHaveLength(1);
    expect(rows[0].code).toMatch(/^WELCOME15-[0-9A-F]{6}$/);
  });
});

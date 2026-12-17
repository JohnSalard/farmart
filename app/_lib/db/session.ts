/**
 * Per-session data: the guest session itself, the cart, the wishlist and the recently viewed list, plus the
 * first-order sign-ups. A session id comes from the `farmart_session` cookie (see `app/_lib/api/http.ts`).
 * Reads take `string | null` and answer an empty collection for a missing session, so a first visit never 404s.
 */
import { randomBytes } from "node:crypto";
import { CART_QTY_MAX, CART_SUGGESTIONS_MAX, RECENTLY_VIEWED_MAX, type CartDto, type ProductCollectionDto } from "../api/types";
import { db } from "./client";
import { PRODUCT_COLUMNS, storeSettings, toProduct, type ProductRow } from "./queries";

/* ---------- Sessions ---------- */

export function sessionExists(id: string | null | undefined): id is string {
  return !!id && db().prepare("SELECT 1 FROM sessions WHERE id = ?").get(id) !== undefined;
}

export function createSession(): string {
  const id = randomBytes(24).toString("base64url");
  db().prepare("INSERT INTO sessions (id) VALUES (?)").run(id);
  return id;
}

/** Its cart, wishlist and history go with it (`ON DELETE CASCADE`). */
export function deleteSession(id: string) {
  db().prepare("DELETE FROM sessions WHERE id = ?").run(id);
}

type ProductRef = { id: number; stock_total: number | null; stock_sold: number | null; name: string };

function productRef(slug: string) {
  return db().prepare("SELECT id, name, stock_total, stock_sold FROM products WHERE slug = ?").get(slug) as ProductRef | undefined;
}

const unitsLeft = (p: ProductRef) => (p.stock_total === null ? Infinity : Math.max(0, p.stock_total - (p.stock_sold ?? 0)));

/* ---------- Cart ---------- */

export function getCart(sessionId: string | null): CartDto {
  const rows = sessionId
    ? (db()
        .prepare(`SELECT ${PRODUCT_COLUMNS}, c.quantity FROM cart_items c JOIN products p ON p.id = c.product_id WHERE c.session_id = ? ORDER BY c.added_at, p.position`)
        .all(sessionId) as (ProductRow & { quantity: number })[])
    : [];
  const items = rows.map((r) => ({ product: toProduct(r), quantity: r.quantity, lineTotal: (r.price_cents * r.quantity) / 100 }));
  const subtotalCents = rows.reduce((sum, r) => sum + r.price_cents * r.quantity, 0);
  const settings = storeSettings();
  const thresholdCents = Math.round(Number(settings.freeDeliveryThreshold) * 100);
  const feeCents = subtotalCents === 0 || subtotalCents >= thresholdCents ? 0 : Math.round(Number(settings.deliveryFee) * 100);
  return {
    items,
    itemCount: rows.reduce((n, r) => n + r.quantity, 0),
    subtotal: subtotalCents / 100,
    delivery: { freeThreshold: thresholdCents / 100, remainingForFree: Math.max(0, thresholdCents - subtotalCents) / 100, fee: feeCents / 100 },
    total: (subtotalCents + feeCents) / 100,
  };
}

export type CartWrite =
  | { ok: true; cart: CartDto }
  | { ok: false; reason: "not-found" | "not-in-cart" }
  | { ok: false; reason: "out-of-stock"; left: number; name: string };

/** Adds to the line (capped at 99). Fails when the stock left can't cover the new quantity. */
export function addToCart(sessionId: string, slug: string, quantity: number): CartWrite {
  const p = productRef(slug);
  if (!p) return { ok: false, reason: "not-found" };
  const current = db().prepare("SELECT quantity FROM cart_items WHERE session_id = ? AND product_id = ?").get(sessionId, p.id) as { quantity: number } | undefined;
  const next = Math.min(CART_QTY_MAX, (current?.quantity ?? 0) + quantity);
  if (next > unitsLeft(p)) return { ok: false, reason: "out-of-stock", left: unitsLeft(p), name: p.name };
  db()
    .prepare("INSERT INTO cart_items (session_id, product_id, quantity) VALUES (?, ?, ?) ON CONFLICT (session_id, product_id) DO UPDATE SET quantity = excluded.quantity")
    .run(sessionId, p.id, next);
  return { ok: true, cart: getCart(sessionId) };
}

export function setCartQuantity(sessionId: string | null, slug: string, quantity: number): CartWrite {
  const p = productRef(slug);
  if (!p || !sessionId) return { ok: false, reason: "not-in-cart" };
  if (quantity > unitsLeft(p)) return { ok: false, reason: "out-of-stock", left: unitsLeft(p), name: p.name };
  const { changes } = db().prepare("UPDATE cart_items SET quantity = ? WHERE session_id = ? AND product_id = ?").run(quantity, sessionId, p.id);
  return changes ? { ok: true, cart: getCart(sessionId) } : { ok: false, reason: "not-in-cart" };
}

export function removeFromCart(sessionId: string | null, slug: string): CartWrite {
  const p = productRef(slug);
  if (!p || !sessionId) return { ok: false, reason: "not-in-cart" };
  const { changes } = db().prepare("DELETE FROM cart_items WHERE session_id = ? AND product_id = ?").run(sessionId, p.id);
  return changes ? { ok: true, cart: getCart(sessionId) } : { ok: false, reason: "not-in-cart" };
}

/**
 * For a cart short of free delivery: in-stock products it doesn't hold yet. Those that close the gap on their own
 * come first (cheapest first, so the shopper overshoots least), then the ones that get closest to it.
 * Empty for an empty cart and once delivery is free.
 */
export function getCartSuggestions(sessionId: string | null): ProductCollectionDto {
  const cart = getCart(sessionId);
  const gap = Math.round(cart.delivery.remainingForFree * 100);
  if (!sessionId || cart.items.length === 0 || gap <= 0) return { items: [], count: 0 };
  const rows = db()
    .prepare(
      `SELECT ${PRODUCT_COLUMNS} FROM products p
       WHERE (p.stock_total IS NULL OR p.stock_total > COALESCE(p.stock_sold, 0))
         AND p.id NOT IN (SELECT product_id FROM cart_items WHERE session_id = ?)
       ORDER BY p.price_cents < ?, abs(p.price_cents - ?), p.position LIMIT ?`,
    )
    .all(sessionId, gap, gap, CART_SUGGESTIONS_MAX) as ProductRow[];
  return { items: rows.map(toProduct), count: rows.length };
}

/* ---------- Wishlist & recently viewed ---------- */

function collection(table: "wishlist_items" | "recently_viewed", column: "saved_at" | "viewed_at", sessionId: string | null, limit = 1000): ProductCollectionDto {
  const rows = sessionId
    ? (db()
        .prepare(`SELECT ${PRODUCT_COLUMNS} FROM ${table} x JOIN products p ON p.id = x.product_id WHERE x.session_id = ? ORDER BY x.${column} DESC LIMIT ?`)
        .all(sessionId, limit) as ProductRow[])
    : [];
  return { items: rows.map(toProduct), count: rows.length };
}

export const getWishlist = (sessionId: string | null) => collection("wishlist_items", "saved_at", sessionId);

/** Idempotent: saving twice keeps one entry (and its original date). `null` for an unknown slug. */
export function saveToWishlist(sessionId: string, slug: string): ProductCollectionDto | null {
  const p = productRef(slug);
  if (!p) return null;
  db().prepare("INSERT OR IGNORE INTO wishlist_items (session_id, product_id) VALUES (?, ?)").run(sessionId, p.id);
  return getWishlist(sessionId);
}

/** Idempotent: removing a product that isn't saved still succeeds. */
export function removeFromWishlist(sessionId: string | null, slug: string): ProductCollectionDto {
  if (sessionId) db().prepare("DELETE FROM wishlist_items WHERE session_id = ? AND product_id = (SELECT id FROM products WHERE slug = ?)").run(sessionId, slug);
  return getWishlist(sessionId);
}

export const getRecentlyViewed = (sessionId: string | null) => collection("recently_viewed", "viewed_at", sessionId, RECENTLY_VIEWED_MAX);

/** Moves the product to the front and keeps the newest 24. `false` for an unknown slug. */
export function recordView(sessionId: string, slug: string): boolean {
  const p = productRef(slug);
  if (!p) return false;
  db()
    .prepare(
      `INSERT INTO recently_viewed (session_id, product_id) VALUES (?, ?)
       ON CONFLICT (session_id, product_id) DO UPDATE SET viewed_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`,
    )
    .run(sessionId, p.id);
  db()
    .prepare(
      `DELETE FROM recently_viewed WHERE session_id = ? AND product_id NOT IN
         (SELECT product_id FROM recently_viewed WHERE session_id = ? ORDER BY viewed_at DESC LIMIT ?)`,
    )
    .run(sessionId, sessionId, RECENTLY_VIEWED_MAX);
  return true;
}

/* ---------- Sign-ups ---------- */

/** Stores the address once (case-insensitive). Callers answer the same either way, so it can't reveal sign-ups. */
export function recordSignup(email: string) {
  const code = `WELCOME15-${randomBytes(3).toString("hex").toUpperCase()}`;
  db().prepare("INSERT OR IGNORE INTO signups (email, code) VALUES (?, ?)").run(email, code);
}

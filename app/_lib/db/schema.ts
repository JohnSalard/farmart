import type { DatabaseSync } from "node:sqlite";

/** Bump when the DDL changes; `ensureDatabase` rebuilds the database when the stored version differs. */
export const SCHEMA_VERSION = 2;

/**
 * Money is stored in integer cents (`*_cents`) so sums and comparisons are exact; the API converts to dollars.
 * Categories and brands are matched by exact name, as the storefront URLs (`?category=`, `?brand=`) do.
 */
export const DDL = `
CREATE TABLE store_settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE perks (
  id       INTEGER PRIMARY KEY,
  position INTEGER NOT NULL,
  icon     TEXT NOT NULL,
  title    TEXT NOT NULL,
  body     TEXT NOT NULL
);

CREATE TABLE categories (
  name     TEXT PRIMARY KEY,
  icon     TEXT NOT NULL,
  position INTEGER NOT NULL
);

CREATE TABLE products (
  id              INTEGER PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE CHECK (slug <> 'new'),
  name            TEXT NOT NULL UNIQUE,
  brand           TEXT NOT NULL,
  category        TEXT NOT NULL REFERENCES categories(name),
  emoji           TEXT NOT NULL,
  tile            TEXT NOT NULL,
  price_cents     INTEGER NOT NULL CHECK (price_cents > 0),
  old_price_cents INTEGER CHECK (old_price_cents IS NULL OR old_price_cents > price_cents),
  rating          REAL NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
  review_count    INTEGER NOT NULL DEFAULT 0 CHECK (review_count >= 0),
  unit            TEXT,
  stock_total     INTEGER CHECK (stock_total IS NULL OR stock_total >= 0),
  stock_sold      INTEGER CHECK (stock_sold IS NULL OR stock_sold >= 0),
  description     TEXT,
  storage         TEXT,
  position        INTEGER NOT NULL,              -- "featured" sort order
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX products_category ON products(category);
CREATE INDEX products_brand ON products(brand);
CREATE INDEX products_price ON products(price_cents);

CREATE TABLE shelves (
  id       TEXT PRIMARY KEY,
  title    TEXT NOT NULL,
  position INTEGER NOT NULL
);

CREATE TABLE shelf_items (
  shelf_id   TEXT NOT NULL REFERENCES shelves(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  position   INTEGER NOT NULL,
  PRIMARY KEY (shelf_id, product_id)
);

CREATE TABLE reviews (
  id         INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  author     TEXT NOT NULL,
  rating     INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text       TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX reviews_product ON reviews(product_id, created_at DESC);

-- Guest sessions (HttpOnly cookie farmart_session): the cart, wishlist and history work before sign-in.
CREATE TABLE sessions (
  id         TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE cart_items (
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity   INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 99),
  added_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (session_id, product_id)
);

CREATE TABLE wishlist_items (
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  saved_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (session_id, product_id)
);

CREATE TABLE recently_viewed (
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  viewed_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (session_id, product_id)
);

-- First-order offer sign-ups. No email is sent; the address and its code are only stored.
CREATE TABLE signups (
  email      TEXT PRIMARY KEY COLLATE NOCASE,
  code       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE brand_offers (
  id            INTEGER PRIMARY KEY,
  position      INTEGER NOT NULL,
  brand         TEXT NOT NULL,
  title         TEXT NOT NULL,
  emoji         TEXT NOT NULL,
  tile          TEXT NOT NULL,
  category      TEXT REFERENCES categories(name),
  product_brand TEXT,
  CHECK (category IS NOT NULL OR product_brand IS NOT NULL)
);
`;

/**
 * What each table and column means, for the database document (`npm run erd` → DATABASE.md, and the
 * /database page). Keep it next to the DDL and update both together; `npm run erd -- --check` fails when a
 * table or column is missing here.
 */
export const SCHEMA_DOCS: Record<string, { group: string; about: string; columns: Record<string, string> }> = {
  store_settings: {
    group: "Store",
    about: "Key/value store settings for `GET /store`, the header, footer and delivery rules.",
    columns: {
      key: "Setting name: name, tagline, phone, supportHours, freeDeliveryThreshold, deliveryFee, sameDayCutoff, …",
      value: "Setting value as text; money settings are dollars (\"50\", \"4.99\")",
    },
  },
  perks: {
    group: "Store",
    about: "Store promises shown under the home hero and beside product detail.",
    columns: { id: "Row id", position: "Display order", icon: "Emoji", title: "Short title", body: "One sentence" },
  },
  categories: {
    group: "Catalog",
    about: "Shop categories. Products and brand offers reference them by exact name, as `?category=` URLs do.",
    columns: { name: "Category name, also its URL value", icon: "Emoji for the tile", position: "Display order" },
  },
  products: {
    group: "Catalog",
    about: "The catalog. Empty until `npm run db:seed` runs; created and edited through the product form or the admin API.",
    columns: {
      id: "Row id",
      slug: "URL id derived from the name; never 'new' (that is /products/new)",
      name: "Unique display name",
      brand: "Brand name (free text, filterable)",
      category: "References categories.name",
      emoji: "Emoji art standing in for a photo",
      tile: "Tailwind class of the pastel art tile, e.g. bg-orange-50",
      price_cents: "Price in cents, greater than 0",
      old_price_cents: "Original price in cents when on sale; must exceed price_cents",
      rating: "Average rating 0-5",
      review_count: "Headline review count",
      unit: "Pack size, e.g. 1kg (unit price is derived from it)",
      stock_total: "Units stocked; null means stock isn't tracked",
      stock_sold: "Units sold, capped at stock_total",
      description: "Description tab text; null uses a default",
      storage: "Storage advice; null uses a default",
      position: "Featured sort order",
      created_at: "ISO-8601 UTC; drives the newest sort",
    },
  },
  shelves: {
    group: "Catalog",
    about: "Curated home-page shelves (top-saver, best-sellers, new-this-week).",
    columns: { id: "Shelf id used in /shelves/{shelf}", title: "Section heading", position: "Display order" },
  },
  shelf_items: {
    group: "Catalog",
    about: "Which products appear on which shelf, in order.",
    columns: { shelf_id: "References shelves.id", product_id: "References products.id", position: "Order on the shelf" },
  },
  reviews: {
    group: "Catalog",
    about: "Review rows listed on the Reviews tab (products.review_count stays the headline number).",
    columns: {
      id: "Row id",
      product_id: "References products.id",
      author: "Display name",
      rating: "Stars 1-5",
      text: "Review text",
      created_at: "ISO-8601 UTC",
    },
  },
  brand_offers: {
    group: "Catalog",
    about: "Featured brand promo cards on the home page. Each links to a category or a brand filter.",
    columns: {
      id: "Row id",
      position: "Display order",
      brand: "Promo brand name",
      title: "Card headline",
      emoji: "Card art",
      tile: "Tailwind class of the card tile",
      category: "Category the card opens (references categories.name)",
      product_brand: "Brand filter the card opens, when the brand sells catalog products",
    },
  },
  sessions: {
    group: "Guest session",
    about: "Guest sessions behind the HttpOnly farmart_session cookie; created by the first cart, wishlist or history write.",
    columns: { id: "Random base64url token (the cookie value)", created_at: "ISO-8601 UTC" },
  },
  cart_items: {
    group: "Guest session",
    about: "A session's cart lines. Quantity is capped by units left when written.",
    columns: {
      session_id: "References sessions.id",
      product_id: "References products.id",
      quantity: "1-99",
      added_at: "ISO-8601 UTC; cart order",
    },
  },
  wishlist_items: {
    group: "Guest session",
    about: "Products a session saved with the ♡ Save button.",
    columns: { session_id: "References sessions.id", product_id: "References products.id", saved_at: "ISO-8601 UTC; newest first" },
  },
  recently_viewed: {
    group: "Guest session",
    about: "Product pages a session opened; re-viewing moves a product to the front, and the list is trimmed to 24.",
    columns: { session_id: "References sessions.id", product_id: "References products.id", viewed_at: "ISO-8601 UTC; newest first" },
  },
  signups: {
    group: "Marketing",
    about: "First-order offer sign-ups. Stored only; the demo sends no email.",
    columns: { email: "Address, unique ignoring case", code: "Offer code WELCOME15-XXXXXX", created_at: "ISO-8601 UTC" },
  },
};

/** Dropped in this order (children first) when the schema version changes. */
const TABLES = [
  "signups", "recently_viewed", "wishlist_items", "cart_items", "sessions", "reviews",
  "brand_offers", "shelf_items", "shelves", "products", "categories", "perks", "store_settings",
];

/** Store configuration: the app reads it on every page, so a new database always has it. It is not catalog data. */
const STORE_SETTINGS = {
  name: "Farmart Grocery",
  phone: "(800) 332-6566",
  supportHours: "24/7",
  freeDeliveryThreshold: "50",
  sameDayCutoff: "14:00",
  deliveryFee: "4.99",
};

/**
 * Creates (or, after a `SCHEMA_VERSION` bump, re-creates) the tables and the store settings. It adds no catalog
 * data: products, categories, shelves, reviews, perks and brand offers come from the top-level `seed/` folder
 * (outside `app/`), loaded with `npm run db:seed`.
 * Runs in one `BEGIN IMMEDIATE` transaction and re-checks inside it, so several processes opening a new
 * file at once (`next build` prerenders with parallel workers) serialize instead of creating it twice.
 */
export function ensureDatabase(db: DatabaseSync) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const { user_version: version } = db.prepare("PRAGMA user_version").get() as { user_version: number };
    if (version !== SCHEMA_VERSION) {
      for (const t of TABLES) db.exec(`DROP TABLE IF EXISTS ${t}`);
      db.exec(DDL);
      const setting = db.prepare("INSERT INTO store_settings (key, value) VALUES (?, ?)");
      for (const [k, v] of Object.entries(STORE_SETTINGS)) setting.run(k, v);
      db.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

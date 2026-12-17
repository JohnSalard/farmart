/**
 * The shape of a product and the helpers around it (slugs, links, SKU, stock, unit price). This file holds no
 * data: the starter catalog lives in the top-level `seed/` folder (`seed/catalog.json`) and is loaded
 * into the database with `npm run db:seed`. `/design`, Storybook and the OpenAPI examples use `samples.ts`.
 */
export type Product = {
  brand: string;
  name: string;
  emoji: string;
  bg: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  unit?: string;
  sale?: string;
  sold?: number;
  stock?: number;
  category: string;
};

export function productSlug(p: Pick<Product, "name">) {
  return p.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function productHref(p: Pick<Product, "name">) {
  return `/products/${productSlug(p)}`;
}

/** The product list preselected to one category. */
export function categoryHref(category: string) {
  return `/products?category=${encodeURIComponent(category)}`;
}

/** The product list preselected to one brand (matches `Product.brand` exactly). */
export function brandHref(brand: string) {
  return `/products?brand=${encodeURIComponent(brand)}`;
}

/** Where a featured brand card leads. */
export function brandCardHref(b: { productBrand?: string; category?: string }) {
  if (b.productBrand) return brandHref(b.productBrand);
  return b.category ? categoryHref(b.category) : "/products";
}

/** Display SKU derived from the slug and price. */
export function productSku(p: Product) {
  return `FM-${productSlug(p).slice(0, 6).replace(/-+$/, "").toUpperCase()}-${Math.round(p.price * 100)}`;
}

/** Units left, when stock is tracked. */
export function unitsLeft(p: Product) {
  return p.stock !== undefined && p.sold !== undefined ? p.stock - p.sold : undefined;
}

/**
 * Comparable unit price ("$12.35 / kg"), when the pack size is a single weight or volume such as
 * "500g", "1kg", "330ml" or "1L". Multi-item packs ("24 pieces / box") return undefined.
 */
export function unitPrice(p: Pick<Product, "price" | "unit">) {
  const m = p.unit?.match(/^(\d+(?:\.\d+)?)\s*(kg|g|l|ml)$/i);
  if (!m) return undefined;
  const qty = parseFloat(m[1]);
  const u = m[2].toLowerCase();
  const [base, label] = u === "g" ? [qty / 1000, "kg"] : u === "ml" ? [qty / 1000, "L"] : [qty, u === "l" ? "L" : "kg"];
  return `$${(p.price / base).toFixed(2)} / ${label}`;
}

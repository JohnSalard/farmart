/**
 * The product form's rules, shared by the form (instant feedback), the `saveProduct` Server Action and the
 * `POST`/`PUT /api/v1/products` handlers (authoritative). `errors` keys are the form's field names, and the
 * messages are the ones the form shows, so a 422 can be rendered under the right field as-is.
 */
import {
  PRODUCT_BRAND_MAX,
  PRODUCT_DESC_MAX,
  PRODUCT_EMOJI_MAX,
  PRODUCT_NAME_MAX,
  PRODUCT_NAME_MIN,
  PRODUCT_PRICE_MAX,
  PRODUCT_STOCK_MAX,
  PRODUCT_TILES,
  PRODUCT_UNIT_MAX,
  type ProductInputDto,
} from "./types";

export type ProductInputErrors = Partial<Record<keyof ProductInputDto, string>>;
export type ProductInputResult = { ok: true; value: ProductInputDto } | { ok: false; errors: ProductInputErrors };

const str = (v: unknown) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const blank = (v: unknown) => v === undefined || v === null || (typeof v === "string" && v.trim() === "");
const num = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN);
const cents = (n: number) => Math.round(n * 100) / 100;
const isOneCharacter = (s: string) => s.length <= PRODUCT_EMOJI_MAX && [...new Intl.Segmenter().segment(s)].length === 1;

/**
 * Accepts the raw JSON body (numbers) or the form's string values. `knownCategories` is checked only when
 * given (the server passes the database's list; the browser's select can only offer valid ones).
 */
export function validateProductInput(raw: unknown, knownCategories?: string[]): ProductInputResult {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const e: ProductInputErrors = {};

  const name = str(r.name).trim();
  if (name.length < PRODUCT_NAME_MIN) e.name = `Enter a product name of at least ${PRODUCT_NAME_MIN} characters.`;
  else if (name.length > PRODUCT_NAME_MAX) e.name = `Keep the name under ${PRODUCT_NAME_MAX} characters.`;

  const brand = str(r.brand).trim();
  if (!brand) e.brand = "Enter the brand.";
  else if (brand.length > PRODUCT_BRAND_MAX) e.brand = `Keep the brand under ${PRODUCT_BRAND_MAX} characters.`;

  const category = str(r.category);
  if (!category) e.category = "Choose a category.";
  else if (knownCategories && !knownCategories.includes(category)) e.category = "Choose a category from the list.";

  // Rounded before the checks, so they see the cents the database will store.
  const price = cents(num(r.price));
  if (!(price > 0)) e.price = "Enter a price greater than $0.";
  else if (price > PRODUCT_PRICE_MAX) e.price = `Enter a price of $${PRODUCT_PRICE_MAX.toLocaleString("en-US")} or less.`;

  const oldPrice = blank(r.oldPrice) ? null : cents(num(r.oldPrice));
  if (oldPrice !== null && !(oldPrice > price)) e.oldPrice = "Original price must be higher than the price.";
  else if (oldPrice !== null && oldPrice > PRODUCT_PRICE_MAX) e.oldPrice = `Enter an original price of $${PRODUCT_PRICE_MAX.toLocaleString("en-US")} or less.`;

  const unit = blank(r.unit) ? null : str(r.unit).trim();
  if (unit && unit.length > PRODUCT_UNIT_MAX) e.unit = `Keep the pack size under ${PRODUCT_UNIT_MAX} characters.`;

  const stock = blank(r.stock) ? null : num(r.stock);
  if (stock !== null && !(Number.isInteger(stock) && stock >= 0)) e.stock = "Stock must be a whole number, 0 or more.";
  else if (stock !== null && stock > PRODUCT_STOCK_MAX) e.stock = `Keep the stock at ${PRODUCT_STOCK_MAX.toLocaleString("en-US")} or less.`;

  const emoji = str(r.emoji).trim();
  if (!emoji) e.emoji = "Choose the product art.";
  else if (!isOneCharacter(emoji)) e.emoji = "Use a single emoji as the product art.";

  const tile = str(r.tile);
  if (!(PRODUCT_TILES as readonly string[]).includes(tile)) e.tile = "Choose a tile color.";

  const description = str(r.description);
  if (description.length > PRODUCT_DESC_MAX) e.description = `Keep it under ${PRODUCT_DESC_MAX} characters.`;

  if (Object.keys(e).length) return { ok: false, errors: e };
  return {
    ok: true,
    value: { name, brand, category, price, oldPrice, unit, stock, emoji, tile, description: description.trim() },
  };
}

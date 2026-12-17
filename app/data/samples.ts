import type { CartDto, ProductDto } from "../_lib/api/types";
import { productSlug, unitPrice, unitsLeft, type Product } from "./catalog";

/** A few products for `/design`, Storybook and the OpenAPI examples. Not the seed: the app's starter data is in the top-level `seed/` folder. */
export const sampleProducts: Product[] = [
  { brand: "Ice Beer", name: "Ice Beer's Beer 350ml x 24 Pieces", emoji: "🍺", bg: "bg-emerald-50", price: 39.6, oldPrice: 47.7, rating: 4, reviews: 3, unit: "24 pieces / box", sale: "Save 17%", sold: 30, stock: 40, category: "Wine & Spirits" },
  { brand: "Meat Brand", name: "British Beef Mince (10% Fat)", emoji: "🥩", bg: "bg-red-50", price: 26.86, oldPrice: 32.0, rating: 4, reviews: 2, unit: "500g", sold: 15, stock: 50, category: "Raw Meats" },
  { brand: "Farmart", name: "Farmart Farmhouse Soft White", emoji: "🍞", bg: "bg-amber-50", price: 12.7, rating: 5, reviews: 4, unit: "800g", sold: 12, stock: 35, category: "Breads & Sweets" },
  { brand: "Sunny Grove", name: "Blood Oranges, 1kg Net", emoji: "🍊", bg: "bg-orange-50", price: 12.35, rating: 4, reviews: 1, unit: "1kg", sold: 40, stock: 63, category: "Fruits & Vegetables" },
  { brand: "Asda", name: "Asda Sweet Clementines", emoji: "🍊", bg: "bg-lime-50", price: 18.2, rating: 4, reviews: 3, unit: "1kg", category: "Fruits & Vegetables" },
  { brand: "ManFurry", name: "10 Yellow Mango Kesar", emoji: "🥭", bg: "bg-yellow-50", price: 5.5, oldPrice: 6.7, rating: 5, reviews: 6, unit: "1 box", sale: "Save 18%", category: "Fruits & Vegetables" },
];

/** Categories, featured brands, perks and reviews for the same specimens. */
export const sampleCategories = [
  { name: "Fruits & Vegetables", icon: "🍊" },
  { name: "Breads & Sweets", icon: "🥖" },
  { name: "Frozen Seafoods", icon: "🦀" },
  { name: "Raw Meats", icon: "🥩" },
  { name: "Wine & Spirits", icon: "🍷" },
  { name: "Coffee & Tea", icon: "☕" },
  { name: "Milk & Dairy", icon: "🥛" },
  { name: "Pet Foods", icon: "🐾" },
];

export const sampleBrands = [
  { brand: "FOODPOUCH", title: "New Snacks Release", emoji: "🍿", bg: "bg-indigo-100", category: "Breads & Sweets" },
  { brand: "TEA JOY", title: "Happy Tea 100% Organic. From $29.9", emoji: "🍵", bg: "bg-amber-50", category: "Coffee & Tea" },
  { brand: "SODA BRAND", title: "Soda Can Box 24 Pieces - 30% OFF", emoji: "🥫", bg: "bg-slate-200", category: "Wine & Spirits" },
  { brand: "FARMART", title: "Fresh Meat Sausage. BUY 2 GET 1!", emoji: "🌭", bg: "bg-emerald-100", productBrand: "Farmart" },
];

export const samplePerks = [
  { icon: "🚚", title: "Free delivery", body: "On orders over $50, same day before 2pm." },
  { icon: "🌿", title: "Fresh guarantee", body: "Not fresh? We refund or replace, no questions." },
  { icon: "↺", title: "Easy returns", body: "Return unopened items within 7 days." },
  { icon: "🔒", title: "Secure payment", body: "Cards, wallets and cash on delivery." },
];

export const sampleReviews = [
  { who: "Anna K.", rating: 5, text: "Exactly as described and arrived super fresh. Will order again." },
  { who: "Tom W.", rating: 4, text: "Good quality for the price. Delivery was quick." },
];

/** The biggest discount among `sampleProducts`, in percent. */
export const sampleBestDealPercent = Math.max(
  0,
  ...sampleProducts.filter((p) => p.oldPrice).map((p) => Math.round((1 - p.price / p.oldPrice!) * 100)),
);

/**
 * API-shaped sample data built from `sampleProducts`, for `/design` specimens and Storybook. No database import, so it
 * bundles for the browser. The live pages get these shapes from `/api/v1` instead.
 */

/** A catalog product in the `Product` DTO shape the API returns. */
export function productDto(p: Product): ProductDto {
  const left = unitsLeft(p);
  return {
    slug: productSlug(p),
    name: p.name,
    brand: p.brand,
    category: p.category,
    emoji: p.emoji,
    tile: p.bg,
    price: p.price,
    oldPrice: p.oldPrice ?? null,
    discountPercent: p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : null,
    rating: p.rating,
    reviewCount: p.reviews,
    unit: p.unit ?? null,
    unitPrice: unitPrice(p) ?? null,
    stock: p.stock !== undefined && left !== undefined ? { total: p.stock, sold: p.sold ?? 0, left, low: left <= p.stock * 0.25 } : null,
  };
}

const cents = (n: number) => Math.round(n * 100) / 100;

/** A cart with the server's totals rule: $4.99 delivery, free from $50 (and on an empty cart). */
export function sampleCart(lines: { product: Product; quantity: number }[], freeThreshold = 50, fee = 4.99): CartDto {
  const items = lines.map(({ product, quantity }) => ({ product: productDto(product), quantity, lineTotal: cents(product.price * quantity) }));
  const subtotal = cents(items.reduce((sum, l) => sum + l.lineTotal, 0));
  const deliveryFee = items.length === 0 || subtotal >= freeThreshold ? 0 : fee;
  return {
    items,
    itemCount: items.reduce((n, l) => n + l.quantity, 0),
    subtotal,
    delivery: { freeThreshold, remainingForFree: cents(Math.max(0, freeThreshold - subtotal)), fee: deliveryFee },
    total: cents(subtotal + deliveryFee),
  };
}

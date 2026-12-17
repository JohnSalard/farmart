import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { getProductDetail, getProductInput, listBrandNames, listProductSlugs, listRelatedProducts, listReviews } from "./db/products";
import { getHomeFeed, listCategories, storeSettings } from "./db/queries";
import { db } from "./db/client";

/** Cache tags. Product writes invalidate both: category product counts change with the catalog. */
export const CATEGORIES_TAG = "categories";
export const PRODUCTS_TAG = "products";
export const STORE_TAG = "store";

/**
 * Data for server components. Pages call the same query layer the `/api/v1` Route Handlers use (fetching
 * your own Route Handler from a server component would add an HTTP hop for nothing), so the page and
 * `GET /api/v1/home` always agree.
 *
 * `connection()` makes the read happen per request: SQLite is synchronous, so without it Next.js would
 * bake a build-time snapshot into the prerendered page. Callers must sit inside `<Suspense>`.
 */
export async function loadHomeFeed() {
  await connection();
  return getHomeFeed();
}

/**
 * Categories for the header's search scope select, on every page. Cached rather than per-request, so each page's
 * header stays in its static shell: the first read (at build time) is reused, refreshes at most hourly
 * (`cacheLife("hours")`), or immediately on `revalidateTag(CATEGORIES_TAG)`.
 */
export async function loadCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATEGORIES_TAG);
  return listCategories().map(({ name, icon }) => ({ name, icon }));
}

/* ---------- Cached catalog reads (product pages, header, footer) ----------
 * Products change only through the admin writes, which invalidate PRODUCTS_TAG (`updateTag` in the form's
 * Server Action, `revalidateTag` in the HTTP API), so these pages stay prerendered and still show edits at once.
 */

/** Store contact and promises for the header, footer and product aside. */
export async function loadStoreBasics() {
  "use cache";
  cacheLife("hours");
  cacheTag(STORE_TAG);
  const s = storeSettings();
  const perks = (db().prepare("SELECT icon, title, body FROM perks ORDER BY position").all() as { icon: string; title: string; body: string }[]).map((p) => ({ ...p }));
  return { phone: s.phone, supportHours: s.supportHours, freeDeliveryThreshold: Number(s.freeDeliveryThreshold), sameDayCutoff: s.sameDayCutoff, perks };
}

export async function loadProduct(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  return getProductDetail(slug);
}

export async function loadProductInput(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  return getProductInput(slug);
}

export async function loadRelatedProducts(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  return listRelatedProducts(slug) ?? [];
}

export async function loadReviews(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  return listReviews(slug);
}

/** Every product slug. */
export async function loadProductSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  return listProductSlugs();
}

/**
 * `generateStaticParams` for the product routes. Cache Components rejects an empty list, and a database
 * without products (before `npm run db:seed` runs) has no slugs, so it prerenders one placeholder slug
 * that matches no product (`proxy.ts` answers 404 for it, like any unknown slug).
 */
export async function productStaticParams() {
  const slugs = await loadProductSlugs();
  return (slugs.length ? slugs : ["no-products-yet"]).map((slug) => ({ slug }));
}

/** Brand suggestions for the product form. */
export async function loadBrandNames() {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);
  return listBrandNames();
}

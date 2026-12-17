/**
 * Response shapes of the `/api/v1` endpoints, as defined in `app/docs/openapi.ts` (and exported to swagger.json).
 * Shared by the route handlers, the server data layer and client components, so it holds types and pure helpers only.
 */
import type { Product } from "../../data/catalog";

export const API_BASE = "/api/v1";

/** `GET /products?sort=`. `ProductBrowser` labels each key, and the spec's enum is built from this list. */
export const SORT_KEYS = ["featured", "price-asc", "price-desc", "rating", "name"] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export const SHELF_IDS = ["top-saver", "best-sellers", "new-this-week"] as const;
export type ShelfId = (typeof SHELF_IDS)[number];

export const PAGE_SIZE_DEFAULT = 8;
export const PAGE_SIZE_MAX = 48;
export const QUERY_MAX = 100;

export type StockDto = { total: number; sold: number; left: number; low: boolean };

export type ProductDto = {
  slug: string;
  name: string;
  brand: string;
  category: string;
  emoji: string;
  tile: string;
  price: number;
  oldPrice: number | null;
  discountPercent: number | null;
  rating: number;
  reviewCount: number;
  unit: string | null;
  unitPrice: string | null;
  stock: StockDto | null;
};

export type CategoryDto = { name: string; icon: string; productCount: number };
export type BrandOfferDto = { brand: string; title: string; emoji: string; tile: string; category: string | null; productBrand: string | null };
export type PerkDto = { icon: string; title: string; body: string };

export type StoreInfoDto = {
  name: string;
  phone: string;
  supportHours: string;
  freeDeliveryThreshold: number;
  sameDayCutoff: string;
  perks: PerkDto[];
  deals: { bestDealPercent: number; refreshesAt: string };
};

export type ShelfDto = { id: ShelfId; title: string; items: ProductDto[]; categoryLinks: string[] };

export type HomeFeedDto = {
  store: StoreInfoDto;
  topSaver: ShelfDto;
  categories: CategoryDto[];
  featuredBrands: BrandOfferDto[];
  bestSellers: ShelfDto;
  newThisWeek: ShelfDto;
};

export type FacetDto = { value: string; count: number };

export type ProductPageDto = {
  items: ProductDto[];
  total: number;
  page: number;
  pageSize: number;
  pages: number;
  facets: { categories: FacetDto[]; brands: FacetDto[]; onSale: number };
};

export type ProblemDto = {
  type: string;
  code: string;
  title: string;
  status: number;
  requestId: string;
  detail?: string;
  instance?: string;
  errors?: Record<string, string>;
};

/** Parsed `GET /products` query. */
export type ProductQuery = {
  q: string;
  categories: string[];
  brands: string[];
  sale: boolean;
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number;
  sort: SortKey;
  page: number;
  pageSize: number;
};

/** The query string for `GET /products`. Only non-default values are sent, so URLs stay short and cacheable. */
export function productQueryString(q: Partial<ProductQuery>) {
  const s = new URLSearchParams();
  if (q.q) s.set("q", q.q);
  for (const c of q.categories ?? []) s.append("category", c);
  for (const b of q.brands ?? []) s.append("brand", b);
  if (q.sale) s.set("sale", "1");
  if (q.minPrice != null) s.set("minPrice", String(q.minPrice));
  if (q.maxPrice != null) s.set("maxPrice", String(q.maxPrice));
  if (q.minRating) s.set("minRating", String(q.minRating));
  if (q.sort && q.sort !== "featured") s.set("sort", q.sort);
  if (q.page && q.page !== 1) s.set("page", String(q.page));
  if (q.pageSize && q.pageSize !== PAGE_SIZE_DEFAULT) s.set("pageSize", String(q.pageSize));
  return s.toString();
}

/** Adapts an API product to the `Product` shape the storefront components (`ProductCard`, …) render. */
export function toCardProduct(p: ProductDto): Product {
  return {
    name: p.name,
    brand: p.brand,
    category: p.category,
    emoji: p.emoji,
    bg: p.tile,
    price: p.price,
    oldPrice: p.oldPrice ?? undefined,
    sale: p.discountPercent ? `Save ${p.discountPercent}%` : undefined,
    rating: p.rating,
    reviews: p.reviewCount,
    unit: p.unit ?? undefined,
    stock: p.stock?.total,
    sold: p.stock?.sold,
  };
}

/* ---------- Product detail, reviews, writes ---------- */

export type ProductDetailDto = ProductDto & { sku: string; description: string; storage: string };

export type ReviewDto = { author: string; rating: number; text: string; createdAt: string };
export type ReviewListDto = { average: number; count: number; items: ReviewDto[] };

/** Pastel tiles a product can sit on (DESIGN.md › Product tiles). The form, the spec and the validator share it. */
export const PRODUCT_TILES = [
  "bg-orange-50", "bg-red-50", "bg-rose-50", "bg-amber-50", "bg-yellow-50", "bg-lime-50",
  "bg-green-50", "bg-emerald-50", "bg-sky-50", "bg-indigo-100", "bg-stone-100", "bg-zinc-100",
] as const;

export const PRODUCT_NAME_MIN = 3;
export const PRODUCT_NAME_MAX = 80;
export const PRODUCT_UNIT_MAX = 40;
export const PRODUCT_BRAND_MAX = 40;
/** UTF-16 units: room for the longest single emoji sequence. */
export const PRODUCT_EMOJI_MAX = 16;
export const PRODUCT_DESC_MAX = 300;
/** Dollars and units. They keep cents and counts far inside what SQLite can hand back to JavaScript. */
export const PRODUCT_PRICE_MAX = 100_000;
export const PRODUCT_STOCK_MAX = 1_000_000;

/** `POST /products` and `PUT /products/{slug}` body. */
export type ProductInputDto = {
  name: string;
  brand: string;
  category: string;
  price: number;
  oldPrice: number | null;
  unit: string | null;
  stock: number | null;
  emoji: string;
  tile: string;
  description: string;
};

/* ---------- Session collections ---------- */

export type CartLineDto = { product: ProductDto; quantity: number; lineTotal: number };
export type CartDto = {
  items: CartLineDto[];
  itemCount: number;
  subtotal: number;
  delivery: { freeThreshold: number; remainingForFree: number; fee: number };
  total: number;
};
export const CART_QTY_MAX = 99;
export const RECENTLY_VIEWED_MAX = 24;
export const CART_SUGGESTIONS_MAX = 4;

export type ProductCollectionDto = { items: ProductDto[]; count: number };

export type AccountDto = { email: string; firstOrderOffer: { percent: number; code: string | null; redeemed: boolean } };
export type SignupAcceptedDto = { message: string };

/** Window events the browser components use to share API results (see `client.ts`). Plain constants, so server components can pass them as props. */
export const CART_EVENT = "farmart:cart";
export const WISHLIST_EVENT = "farmart:wishlist";

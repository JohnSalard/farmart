/**
 * The site map behind `/overview`. Hand-maintained: every screen the app can
 * render and every link between them, taken from the pages and the
 * components they compose. Update this file when a route or link changes.
 */

import { productHref } from "../data/catalog";
import { sampleProducts } from "../data/samples";

const sampleHref = productHref(sampleProducts[0]);

/** `shared` is not a page: it's UI repeated on every storefront page (`SiteHeader` and `SiteFooter`). */
export type ScreenKind = "storefront" | "utility" | "form" | "system" | "tool" | "shared";

export type Screen = {
  id: string;
  route: string;
  title: string;
  file: string;
  kind: ScreenKind;
  /** What the screen is for, one line. */
  summary: string;
  /** A concrete URL to open; dynamic routes point at a real product. */
  sample?: string;
  /** Count of statically generated URLs for dynamic routes. */
  instances?: number;
  /** Override the node's live preview: which URL to frame and how tall a slice of it (at 1280px wide) to show. */
  preview?: { src: string; height: number };
  x: number;
  y: number;
};

/**
 * - `content`: links inside the page body (cards, tiles, buttons).
 * - `action`: form and dialog outcomes (Cancel, success dialog).
 * - `header`: `SiteHeader` / `SiteFooter` links, drawn once from the shared chrome node.
 * - `exit`: the "Browse products" action on the utility pages.
 * - `breadcrumb`: `PageHeader` crumbs back up the hierarchy.
 * - `system`: not a link; the server routes the request (proxy rewrite).
 */
export type LinkKind = "content" | "action" | "header" | "exit" | "breadcrumb" | "system";

/** A node side; `-1` / `-2` are extra handles at 30% / 70% along it, for parallel edges. */
export type Side = `${"top" | "right" | "bottom" | "left"}${"" | "-1" | "-2"}`;

export type FlowLink = {
  id: string;
  from: string;
  to: string;
  label: string;
  kind: LinkKind;
  /** The component that renders the link. */
  via: string;
  out?: Side;
  in?: Side;
};

/*
 * Layout (node = 320 × ~235):
 *   row 0  utility pages + dev tools, all reached only from the header
 *   header the shared SiteHeader, fanning up to row 0 and down to Home / Product list
 *   rows 1–3 the shopping flow: home → list → detail → edit, add product, 404
 */
export const screens: Screen[] = [
  { id: "account", route: "/account", title: "Account", file: "app/account/page.tsx", kind: "utility", summary: "UtilityPage + AccountView: API answers 401 (no sign-in yet), so the empty state shows", x: 0, y: 0 },
  { id: "wishlist", route: "/wishlist", title: "Wishlist", file: "app/wishlist/page.tsx", kind: "utility", summary: "UtilityPage + ProductCollectionView: this browser's saved products (GET /wishlist)", x: 420, y: 0 },
  { id: "cart", route: "/cart", title: "Cart", file: "app/cart/page.tsx", kind: "utility", summary: "UtilityPage + CartView: guest cart lines, totals and free-delivery suggestions; checkout disabled", x: 840, y: 0 },
  { id: "recent", route: "/recently-viewed", title: "Recently viewed", file: "app/recently-viewed/page.tsx", kind: "utility", summary: "UtilityPage + ProductCollectionView: products this browser opened, newest first", x: 1260, y: 0 },
  { id: "overview", route: "/overview", title: "UI flow overview", file: "app/overview/page.tsx", kind: "tool", summary: "This map; footer link \"UI flow map\"", x: 1680, y: 0 },
  { id: "design", route: "/design", title: "Design system", file: "app/design/page.tsx", kind: "tool", summary: "Living DESIGN.md style guide; footer link \"Design system\"", x: 2100, y: 0 },
  { id: "docs", route: "/docs", title: "API spec", file: "app/docs/page.tsx", kind: "tool", summary: "OpenAPI 3.1 contract in Swagger UI (raw: /docs/openapi.json); footer link \"API spec\"", x: 2520, y: 0 },
  { id: "database", route: "/database", title: "Database schema", file: "app/database/page.tsx", kind: "tool", summary: "Mermaid ER diagram + table reference, read from the DDL (same source as DATABASE.md, npm run erd); footer link \"Database schema\"", x: 2940, y: 0 },
  {
    id: "header",
    route: "every storefront page",
    title: "SiteHeader + SiteFooter",
    file: "app/components/SiteHeader.tsx",
    kind: "shared",
    summary: "Header (logo, account, wishlist, cart, category button, nav) and footer (shop + account links), on every PageShell page",
    preview: { src: "/", height: 130 },
    x: 1050,
    y: 330,
  },
  { id: "home", route: "/", title: "Home", file: "app/page.tsx", kind: "storefront", summary: "Hero, categories, brands and product shelves", x: 0, y: 520 },
  { id: "products", route: "/products", title: "Product list", file: "app/products/page.tsx", kind: "storefront", summary: "Filter, sort and paginate; ?category= ?brand= ?sale=1 ?sort= preset it", x: 420, y: 520 },
  { id: "new", route: "/products/new", title: "Add product", file: "app/products/new/page.tsx", kind: "form", summary: "ProductFormPage, empty form", x: 1260, y: 520 },
  {
    id: "detail",
    route: "/products/[slug]",
    title: "Product detail",
    file: "app/products/[slug]/page.tsx",
    kind: "storefront",
    summary: "Gallery, info, tabs and related products",
    sample: sampleHref,
    x: 840,
    y: 860,
  },
  {
    id: "edit",
    route: "/products/[slug]/edit",
    title: "Edit product",
    file: "app/products/[slug]/edit/page.tsx",
    kind: "form",
    summary: "ProductFormPage, prefilled",
    sample: `${sampleHref}/edit`,
    x: 1680,
    y: 860,
  },
  {
    id: "notFound",
    route: "404",
    title: "Not found",
    file: "app/not-found.tsx",
    kind: "system",
    summary: "Unknown URL or product slug (real HTTP 404)",
    sample: "/products/no-such-product",
    x: 420,
    y: 1180,
  },
];

const utilityIds = ["account", "wishlist", "cart", "recent"] as const;

export const links: FlowLink[] = [
  // SiteHeader: drawn once from the shared node instead of from every page
  { id: "hd-account", from: "header", to: "account", label: "Account", kind: "header", via: "SiteHeader, SiteFooter", out: "top", in: "bottom" },
  { id: "hd-wishlist", from: "header", to: "wishlist", label: "Wishlist", kind: "header", via: "SiteHeader → CountBadge, SiteFooter", out: "top", in: "bottom" },
  { id: "hd-cart", from: "header", to: "cart", label: "Cart", kind: "header", via: "SiteHeader → CountBadge, SiteFooter", out: "top", in: "bottom" },
  { id: "hd-recent", from: "header", to: "recent", label: "Recently Viewed", kind: "header", via: "SiteHeader, SiteFooter", out: "top", in: "bottom" },
  { id: "hd-overview", from: "header", to: "overview", label: "UI flow map", kind: "header", via: "SiteFooter: Behind the demo", out: "top", in: "bottom" },
  { id: "hd-design", from: "header", to: "design", label: "Design system", kind: "header", via: "SiteFooter: Behind the demo", out: "top", in: "bottom" },
  { id: "hd-docs", from: "header", to: "docs", label: "API spec", kind: "header", via: "SiteFooter: Behind the demo", out: "top", in: "bottom" },
  { id: "hd-database", from: "header", to: "database", label: "Database schema", kind: "header", via: "SiteFooter: Behind the demo", out: "top", in: "bottom" },
  { id: "hd-home", from: "header", to: "home", label: "Logo", kind: "header", via: "SiteHeader → Logo", out: "bottom", in: "top" },
  { id: "hd-products", from: "header", to: "products", label: "Shop · Deals · Special Prices · Fresh · Frozen", kind: "header", via: "SiteHeader: Shop by category button + nav; SiteFooter Shop column", out: "bottom", in: "top" },

  // Page body
  { id: "home-products", from: "home", to: "products", label: "Tiles & banners", kind: "content", via: "CategoryTile, BrandCard, FilterTabs, HeroBanner \"Start shopping\" / \"See all deals\", SectionHeader \"All deals\"", out: "right", in: "left" },
  { id: "home-detail", from: "home", to: "detail", label: "Product card", kind: "content", via: "ProductShelf / ProductGrid → ProductCard", out: "bottom", in: "left" },
  { id: "products-detail", from: "products", to: "detail", label: "Product card / list item", kind: "content", via: "ProductBrowser → ProductCard, ProductListItem", out: "right-1", in: "top-1" },
  { id: "products-new", from: "products", to: "new", label: "Add product", kind: "content", via: "PageHeader action, ProductBrowser", out: "right", in: "left" },
  { id: "detail-products", from: "detail", to: "products", label: "View All", kind: "content", via: "Related ProductShelf → SectionHeader link", out: "top-2", in: "bottom-2" },
  { id: "detail-edit", from: "detail", to: "edit", label: "Edit product", kind: "content", via: "ProductInfo", out: "right", in: "left" },
  { id: "overview-design", from: "overview", to: "design", label: "Design system", kind: "content", via: "PageHeader action", out: "right", in: "left" },
  { id: "docs-overview", from: "docs", to: "overview", label: "UI flow map", kind: "content", via: "PageHeader note link", out: "top-1", in: "top-2" },
  { id: "notFound-products", from: "notFound", to: "products", label: "Browse all products", kind: "content", via: "EmptyState action", out: "top", in: "bottom" },

  // Form and dialog outcomes
  { id: "new-products", from: "new", to: "products", label: "Cancel · Back to list", kind: "action", via: "ProductForm", out: "left-2", in: "right-2" },
  { id: "edit-detail", from: "edit", to: "detail", label: "Cancel · View product", kind: "action", via: "ProductForm + success Dialog", out: "bottom", in: "bottom" },
  { id: "edit-products", from: "edit", to: "products", label: "Back to list", kind: "action", via: "ProductForm success Dialog", out: "top", in: "top-2" },
  { id: "detail-cart", from: "detail", to: "cart", label: "Add To Cart → View Cart", kind: "action", via: "AddToCart Dialog (also on every ProductCard)", out: "top", in: "bottom-1" },

  { id: "cart-detail", from: "cart", to: "detail", label: "Cart line · suggestion", kind: "content", via: "CartLine, CartSuggestions → ProductCard", out: "bottom", in: "top" },

  // Utility pages lead back to the shop
  ...utilityIds.map<FlowLink>((from) => ({
    id: `exit-${from}`,
    from,
    to: "products",
    label: "Browse products",
    kind: "exit",
    via: "UtilityPage → EmptyState action",
    out: "bottom-1",
    in: "top-1",
  })),

  // Server routing
  { id: "detail-404", from: "detail", to: "notFound", label: "Unknown slug", kind: "system", via: "proxy.ts rewrite", out: "bottom-1", in: "right" },
  { id: "edit-404", from: "edit", to: "notFound", label: "Unknown slug", kind: "system", via: "proxy.ts rewrite", out: "bottom-1", in: "right" },

  // Breadcrumbs
  { id: "bc-products-home", from: "products", to: "home", label: "Home", kind: "breadcrumb", via: "PageHeader → Breadcrumb", out: "left", in: "right" },
  { id: "bc-new-home", from: "new", to: "home", label: "Home", kind: "breadcrumb", via: "PageHeader → Breadcrumb", out: "top-1", in: "top-1" },
  { id: "bc-new-products", from: "new", to: "products", label: "Shop", kind: "breadcrumb", via: "PageHeader → Breadcrumb", out: "left-1", in: "right-1" },
  { id: "bc-detail-home", from: "detail", to: "home", label: "Home", kind: "breadcrumb", via: "Breadcrumb", out: "left-2", in: "bottom-2" },
  { id: "bc-detail-products", from: "detail", to: "products", label: "Shop · Category", kind: "breadcrumb", via: "Breadcrumb", out: "left-1", in: "bottom-1" },
  { id: "bc-edit-home", from: "edit", to: "home", label: "Home", kind: "breadcrumb", via: "PageHeader → Breadcrumb", out: "top-1", in: "top-1" },
  { id: "bc-edit-products", from: "edit", to: "products", label: "Shop", kind: "breadcrumb", via: "PageHeader → Breadcrumb", out: "top-1", in: "top-1" },
  { id: "bc-edit-detail", from: "edit", to: "detail", label: "Product name", kind: "breadcrumb", via: "PageHeader → Breadcrumb", out: "left-2", in: "right-2" },
  { id: "bc-docs-home", from: "docs", to: "home", label: "Home", kind: "breadcrumb", via: "PageHeader → Breadcrumb", out: "bottom-2", in: "top-2" },
  { id: "bc-overview-home", from: "overview", to: "home", label: "Home", kind: "breadcrumb", via: "PageHeader → Breadcrumb", out: "bottom-2", in: "top-1" },
  { id: "bc-404-home", from: "notFound", to: "home", label: "Home", kind: "breadcrumb", via: "PageHeader → Breadcrumb", out: "left", in: "bottom" },
  ...utilityIds.map<FlowLink>((from) => ({
    id: `bc-${from}-home`,
    from,
    to: "home",
    label: "Home",
    kind: "breadcrumb",
    via: "UtilityPage → PageHeader → Breadcrumb",
    out: "bottom-2",
    in: "top-1",
  })),
];

/** Self-links the graph can't draw cleanly; listed in the table instead. */
export const selfLinks = [
  { screen: "detail", label: "Related products", via: "ProductShelf → ProductCard" },
  { screen: "products", label: "Category filter · pagination", via: "ProductBrowser (?category=)" },
];

export const linkKinds: { kind: LinkKind; label: string; color: string; dashed?: boolean; defaultOn: boolean }[] = [
  { kind: "content", label: "Page content", color: "#FFB900", defaultOn: true }, // amber-400 (primary)
  { kind: "action", label: "Form / dialog outcome", color: "#0069A8", defaultOn: true }, // sky-700
  { kind: "header", label: "SiteHeader / SiteFooter (every page)", color: "#27272A", defaultOn: true }, // zinc-800
  { kind: "system", label: "Server rewrite (404)", color: "#E7000B", dashed: true, defaultOn: true }, // red-600
  { kind: "exit", label: "Utility page → shop", color: "#FFB900", dashed: true, defaultOn: false }, // amber-400 (primary)
  { kind: "breadcrumb", label: "Breadcrumb", color: "#71717B", dashed: true, defaultOn: false }, // zinc-500
];

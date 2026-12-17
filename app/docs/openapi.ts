/**
 * OpenAPI 3.1 design for the backend the Farmart storefront would need.
 *
 * The demo has no backend: every endpoint here is a proposed contract, derived from what the pages show
 * and do today. Enums and examples come from `app/data/samples.ts` so the spec stays in step with the UI.
 * Served as JSON at `/docs/openapi.json` and rendered with Swagger UI at `/docs`.
 */
import { productSku, productSlug, unitPrice, unitsLeft, type Product } from "../data/catalog";
import {
  sampleBestDealPercent as bestDealPercent,
  sampleBrands as brands,
  sampleCategories as categories,
  samplePerks as storePerks,
  sampleProducts as allProducts,
  sampleReviews,
} from "../data/samples";
import { PAGE_SIZE_DEFAULT, PAGE_SIZE_MAX, CART_SUGGESTIONS_MAX,
  PRODUCT_BRAND_MAX,
  PRODUCT_EMOJI_MAX,
  PRODUCT_PRICE_MAX, PRODUCT_STOCK_MAX, QUERY_MAX, SHELF_IDS, SORT_KEYS } from "../_lib/api/types";
import { PROBLEM_BASE, problemCodes, type ProblemCode } from "../_lib/api/problems";

/** Shared with the route handler and `ProductBrowser`, which labels each key. */
const sortKeys = [...SORT_KEYS];
const PAGE_SIZE = PAGE_SIZE_DEFAULT;
const DESC_MAX = 300;

const categoryNames = categories.map((c) => c.name);
const brandNames = [...new Set(allProducts.map((p) => p.brand))].sort();
const tiles = ["bg-orange-50", "bg-red-50", "bg-rose-50", "bg-amber-50", "bg-yellow-50", "bg-lime-50", "bg-green-50", "bg-emerald-50", "bg-sky-50", "bg-indigo-100", "bg-stone-100", "bg-zinc-100"];

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const response = (name: string) => ({ $ref: `#/components/responses/${name}` });
const json = (schema: object, example?: unknown) => ({
  "application/json": example === undefined ? { schema } : { schema, example },
});

function problemExample(code: ProblemCode, extra: Record<string, unknown> = {}) {
  const { status, title } = problemCodes[code];
  return { type: PROBLEM_BASE + code, code, title, status, requestId: "req_01JF3K8W2N", ...extra };
}

/** One error response. `extra` overrides fields of the example (title, detail, errors). */
const problem = (code: ProblemCode, description: string, extra?: Record<string, unknown>) => ({
  description,
  content: {
    "application/problem+json": {
      schema: ref(code === "validation" ? "ValidationProblem" : "Problem"),
      example: problemExample(code, extra),
    },
  },
});

/** A 422 whose `errors` keys are the request's field names. */
const invalid = (description: string, errors: Record<string, string>) =>
  problem("validation", description, { title: `Please fix ${Object.keys(errors).length} ${Object.keys(errors).length === 1 ? "field" : "fields"}.`, errors });
const slugParam = {
  name: "slug",
  in: "path",
  required: true,
  description: "URL slug derived from the product name (`productSlug`). Names are unique, so slugs are too.",
  schema: { type: "string", pattern: "^[a-z0-9]+(-[a-z0-9]+)*$" },
  example: productSlug(allProducts[3]),
};

/** A product as a card shows it. */
function productExample(p: Product) {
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
    stock: p.stock !== undefined && left !== undefined ? { total: p.stock, sold: p.sold ?? 0, left, low: left / p.stock <= 0.25 } : null,
  };
}

const [beer, mince, bread, oranges] = allProducts;
const productEx = productExample(oranges);

const cartExample = {
  items: [
    { product: productExample(oranges), quantity: 2, lineTotal: 24.7 },
    { product: productExample(bread), quantity: 1, lineTotal: 12.7 },
  ],
  itemCount: 3,
  subtotal: 37.4,
  delivery: { freeThreshold: 50, remainingForFree: 12.6, fee: 4.99 },
  total: 42.39,
};

const spec = {
  openapi: "3.1.0",
  info: {
    title: "Farmart Grocery API",
    version: "1.0.0-draft",
    summary: "Proposed backend contract for the Farmart Grocery storefront.",
    description: [
      "**Implemented.** Every operation is served by Next.js Route Handlers (`app/api/v1/`) from a SQLite database and carries `x-implemented: true`. The storefront's pages use this API: client components call it over HTTP, and server components call the same query layer in-process. \"Try it out\" is disabled on this page.",
      "",
      "Sessions: the cart, wishlist and recently viewed list belong to a guest session in the HttpOnly `farmart_session` cookie, created by the first write. Reads without a session return empty collections. There is no sign-in yet, so `GET /account` always answers 401, and `POST /signups` stores the address but sends no email.",
      "",
      "Admin: `POST`/`PUT /products` need `Authorization: Bearer <FARMART_ADMIN_TOKEN>`; with no token configured on the server they always answer 401. The storefront's product form doesn't use the token: it saves through a Server Action that runs the same validation and writes, and that a production server refuses unless `FARMART_PUBLIC_FORM=1`.",
      "",
      "| Page | Endpoints |",
      "| --- | --- |",
      "| `/` home | `GET /home` (or `GET /store`, `GET /categories`, `GET /brands/featured`, `GET /shelves/{shelf}`), `POST /cart/items`, `POST /signups` |",
      "| `/products` list | `GET /products` (`q`, `category`, `brand`, `sale`, `sort`, `page`) |",
      "| `/products/{slug}` detail | `GET /products/{slug}`, `GET /products/{slug}/related`, `GET /products/{slug}/reviews`, `POST /cart/items`, `POST /recently-viewed` |",
      "| `/products/new` · `/products/{slug}/edit` | `POST /products`, `PUT /products/{slug}` (admin) |",
      "| `/cart` | `GET /cart`, `GET /cart/suggestions`, `PATCH`/`DELETE /cart/items/{slug}` |",
      "| `/wishlist` | `GET /wishlist`, `PUT`/`DELETE /wishlist/{slug}` |",
      "| `/recently-viewed` | `GET /recently-viewed` |",
      "| `/account` | `GET /account` |",
      "| Site header | `GET /cart` (badge count and subtotal), `GET /wishlist` (badge count) |",
      "",
      "Conventions: prices are USD numbers with 2 decimals; categories and brands are matched by exact name, as the current `?category=` and `?brand=` URLs do; errors use RFC 9457 `application/problem+json`.",
      "",
      "### Errors",
      "",
      "Every non-2xx response has the same `Problem` body. Branch on `code`; `errors` appears only on 422 and maps field → message.",
      "",
      "```json",
      JSON.stringify(problemExample("validation", { title: "Please fix 1 field.", instance: "/api/v1/products", errors: { price: "Enter a price greater than $0." } }), null, 2),
      "```",
      "",
      "| code | status | when |",
      "| --- | --- | --- |",
      ...Object.entries(problemCodes).map(([c, v]) => `| \`${c}\` | ${v.status} | ${v.when} |`),
      "",
      "Every operation can also answer `500 internal` (listed as `default`), and every operation with a body can answer `400 bad-request`.",
    ].join("\n"),
  },
  servers: [{ url: "/api/v1", description: "Same origin as the storefront (`app/api/v1/`)" }],
  tags: [
    { name: "Store", description: "Store promises, contact details and the home feed." },
    { name: "Catalog", description: "Products, categories, brands, reviews." },
    { name: "Cart", description: "The shopper's cart, kept per session." },
    { name: "Wishlist", description: "Saved products, kept per session." },
    { name: "Recently viewed", description: "Browsing history, kept per session." },
    { name: "Account", description: "Account and the first-order sign-up offer." },
    { name: "Admin", description: "Catalog management behind the product form." },
  ],
  paths: {
    "/store": {
      get: {
        tags: ["Store"],
        operationId: "getStore",
        "x-implemented": true,
        summary: "Store details",
        description: "Phone and support hours (header, footer), delivery promise (hero, perks strip) and deal timing (`deal-note`).",
        responses: {
          "200": {
            description: "Store details.",
            content: json(ref("StoreInfo"), {
              name: "Farmart Grocery",
              phone: "(800) 332-6566",
              supportHours: "24/7",
              freeDeliveryThreshold: 50,
              sameDayCutoff: "14:00",
              perks: storePerks,
              deals: { bestDealPercent, refreshesAt: "2026-12-11T00:00:00-05:00" },
            }),
          },
        },
      },
    },
    "/home": {
      get: {
        tags: ["Store"],
        operationId: "getHomeFeed",
        "x-implemented": true,
        summary: "Everything the home page shows, in one call",
        description: "Saves the home page five round trips. Each part is also available on its own endpoint.",
        responses: {
          "200": {
            description: "Home page content in page order.",
            content: json(ref("HomeFeed")),
          },
        },
      },
    },
    "/shelves/{shelf}": {
      get: {
        tags: ["Store"],
        operationId: "getShelf",
        "x-implemented": true,
        summary: "One merchandised home shelf",
        parameters: [
          {
            name: "shelf",
            in: "path",
            required: true,
            schema: { type: "string", enum: [...SHELF_IDS] },
          },
        ],
        responses: {
          "200": { description: "The shelf.", content: json(ref("Shelf")) },
          "404": problem("not-found", "Unknown shelf.", { title: "Shelf not found", detail: "There is no shelf called `weekly-picks`." }),
        },
      },
    },
    "/categories": {
      get: {
        tags: ["Catalog"],
        operationId: "listCategories",
        "x-implemented": true,
        summary: "All categories",
        description: "Category tiles, the search scope select and shelf links. `productCount` lets the UI leave empty categories out of shelf links.",
        responses: {
          "200": {
            description: "Categories in display order.",
            content: json(
              { type: "array", items: ref("Category") },
              categories.map((c) => ({ name: c.name, icon: c.icon, productCount: allProducts.filter((p) => p.category === c.name).length })),
            ),
          },
        },
      },
    },
    "/brands/featured": {
      get: {
        tags: ["Catalog"],
        operationId: "listFeaturedBrands",
        "x-implemented": true,
        summary: "Featured brand offers",
        description: "Promo cards. Most featured brands sell nothing in the catalog, so each offer links to a category, or to a brand filter when `productBrand` is set.",
        responses: {
          "200": {
            description: "Offers in display order.",
            content: json(
              { type: "array", items: ref("BrandOffer") },
              brands.map((b) => ({ brand: b.brand, title: b.title, emoji: b.emoji, tile: b.bg, category: b.category ?? null, productBrand: b.productBrand ?? null })),
            ),
          },
        },
      },
    },
    "/products": {
      get: {
        tags: ["Catalog"],
        operationId: "listProducts",
        "x-implemented": true,
        summary: "Search, filter, sort and page products",
        description: [
          "Backs `/products` (`ProductBrowser` calls it on every filter change). The query parameters match the page's URL presets, so a page URL maps straight onto an API call.",
          "",
          "Filters combine with AND; repeated `category` or `brand` values combine with OR. Facet counts power the filter sidebar and are *disjunctive*: each facet applies every filter except its own, so a count says how many results ticking that box would give.",
        ].join("\n"),
        parameters: [
          { name: "q", in: "query", description: "Case-insensitive match on product name or brand (`SearchBar`).", schema: { type: "string", maxLength: QUERY_MAX }, example: "beef" },
          { name: "category", in: "query", description: "Exact category name. Repeat to select several.", schema: { type: "array", items: { type: "string", enum: categoryNames } }, style: "form", explode: true },
          { name: "brand", in: "query", description: "Exact brand name. Repeat to select several.", schema: { type: "array", items: { type: "string" } }, style: "form", explode: true, example: ["Farmart"] },
          { name: "sale", in: "query", description: "`1` keeps only discounted products (`oldPrice` set).", schema: { type: "integer", enum: [0, 1], default: 0 } },
          { name: "minPrice", in: "query", description: "Lowest price in dollars, inclusive (the sidebar's Price › Min).", schema: { type: "number", minimum: 0 }, example: 5 },
          { name: "maxPrice", in: "query", description: "Highest price in dollars, inclusive. Must not be below `minPrice`.", schema: { type: "number", minimum: 0 }, example: 20 },
          { name: "minRating", in: "query", description: "Lowest average rating (the sidebar's Rating radio: 4 or 5).", schema: { type: "number", minimum: 0, maximum: 5, default: 0 } },
          { name: "sort", in: "query", schema: { type: "string", enum: sortKeys, default: "featured" } },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
          { name: "pageSize", in: "query", schema: { type: "integer", minimum: 1, maximum: PAGE_SIZE_MAX, default: PAGE_SIZE } },
        ],
        responses: {
          "200": { description: "A page of results. An empty `items` array is a normal result (the UI shows `empty-state`), and so is a `page` past the last one.", content: json(ref("ProductPage")) },
          "400": problem("bad-request", "A parameter is malformed: an unknown `sort` or `category`, `page=0`, `sale=yes`, or `minPrice` above `maxPrice`.", { detail: `\`sort\` must be one of: ${sortKeys.join(", ")}.` }),
        },
      },
      post: {
        tags: ["Admin"],
        operationId: "createProduct",
        "x-implemented": true,
        summary: "Add a product",
        description: "Backs `/products/new` (the form saves through the `saveProduct` Server Action, which runs this operation's validation and write). Server rules are the form's own (`validateProductInput`), and the 422 `errors` keys are the form's field names.",
        security: [{ adminBearer: [] }],
        requestBody: {
          required: true,
          content: json(ref("ProductInput"), {
            name: "Honeycrisp Apples",
            brand: "Sunny Grove",
            category: "Fruits & Vegetables",
            price: 4.5,
            oldPrice: 5.5,
            unit: "1kg",
            stock: 60,
            emoji: "🍎",
            tile: "bg-red-50",
            description: "Crisp, sweet apples picked this week.",
          }),
        },
        responses: {
          "201": {
            description: "Created. `Location` points at the new product.",
            headers: { Location: { schema: { type: "string" }, example: "/api/v1/products/honeycrisp-apples" } },
            content: json(ref("ProductDetail")),
          },
          "401": response("Unauthorized"),
          "403": response("Forbidden"),
          "409": problem("slug-conflict", "Another product already has this name, so its slug would collide. Names must be unique, and must not slugify to `new`.", { detail: `\`${oranges.name}\` already exists (slug \`${productSlug(oranges)}\`).` }),
          "422": invalid("Validation failed. Messages match the form's.", {
            price: "Enter a price greater than $0.",
            oldPrice: "Original price must be higher than the price.",
          }),
        },
      },
    },
    "/products/{slug}": {
      parameters: [slugParam],
      get: {
        tags: ["Catalog"],
        operationId: "getProduct",
        "x-implemented": true,
        summary: "One product, as the detail page shows it",
        responses: {
          "200": {
            description: "The product.",
            content: json(ref("ProductDetail"), {
              ...productEx,
              sku: productSku(oranges),
              description: `${oranges.name} from ${oranges.brand} is picked and packed the same day it ships.`,
              storage: "Keep in a cool, dry place. Once opened, consume within 3 days.",
            }),
          },
          "404": problem("not-found", "No product has this slug. The page answers with a real 404, as `proxy.ts` does today.", { title: "Product not found" }),
        },
      },
      put: {
        tags: ["Admin"],
        operationId: "updateProduct",
        "x-implemented": true,
        summary: "Edit a product",
        description: "Backs `/products/{slug}/edit` (through the `saveProduct` Server Action). Replaces every editable field; units already sold are kept, capped at the new stock. Renaming changes the slug; the response carries the new one.",
        security: [{ adminBearer: [] }],
        requestBody: { required: true, content: json(ref("ProductInput")) },
        responses: {
          "200": { description: "Updated.", content: json(ref("ProductDetail")) },
          "401": response("Unauthorized"),
          "403": response("Forbidden"),
          "404": response("ProductNotFound"),
          "409": problem("slug-conflict", "The new name collides with another product's slug."),
          "422": invalid("Validation failed. Messages match the form's.", { name: "Enter a product name of at least 3 characters." }),
        },
      },
    },
    "/products/{slug}/related": {
      parameters: [slugParam],
      get: {
        tags: ["Catalog"],
        operationId: "listRelatedProducts",
        "x-implemented": true,
        summary: "Related products",
        description: "Same category first, then the rest of the catalog, never the product itself (`relatedProducts`).",
        parameters: [{ name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 12, default: 6 } }],
        responses: {
          "200": { description: "Related products.", content: json({ type: "array", items: ref("Product") }) },
          "400": problem("bad-request", "`limit` is not a whole number from 1 to 12.", { detail: "`limit` must be a whole number from 1 to 12." }),
          "404": response("ProductNotFound"),
        },
      },
    },
    "/products/{slug}/reviews": {
      parameters: [slugParam],
      get: {
        tags: ["Catalog"],
        operationId: "listProductReviews",
        "x-implemented": true,
        summary: "Rating summary and reviews",
        description: "Backs the Reviews tab. `count` is the number shown in the tab label.",
        responses: {
          "200": {
            description: "Reviews, newest first.",
            content: json(ref("ReviewList"), {
              average: oranges.rating,
              count: oranges.reviews,
              items: sampleReviews.slice(0, oranges.reviews).map((r) => ({ author: r.who, rating: r.rating, text: r.text, createdAt: "2026-11-28T10:15:00Z" })),
            }),
          },
          "404": response("ProductNotFound"),
        },
      },
    },
    "/cart": {
      get: {
        tags: ["Cart"],
        operationId: "getCart",
        "x-implemented": true,
        summary: "The current cart",
        description: "Backs `/cart` and the header badge (`itemCount`, `subtotal`). A new session gets an empty cart, not a 404.",
        security: [{ sessionCookie: [] }],
        responses: { "200": { description: "The cart.", content: json(ref("Cart"), cartExample) } },
      },
    },
    "/cart/suggestions": {
      get: {
        tags: ["Cart"],
        operationId: "getCartSuggestions",
        "x-implemented": true,
        summary: "Products toward free delivery",
        description: `Backs the suggestions on \`/cart\`. For a cart short of free delivery: up to ${CART_SUGGESTIONS_MAX} in-stock products that aren't in it, those that close the gap on their own first (cheapest first), then the closest to it. Empty for an empty cart and once delivery is free.`,
        security: [{ sessionCookie: [] }],
        responses: { "200": { description: "Suggested products.", content: json(ref("ProductCollection")) } },
      },
    },
    "/cart/items": {
      post: {
        tags: ["Cart"],
        operationId: "addCartItem",
        "x-implemented": true,
        summary: "Add to cart",
        description: "Backs every \"Add To Cart\" (cards, highlighted card, detail page, `buy-bar`). Adding a product already in the cart increases its quantity, capped at 99.",
        security: [{ sessionCookie: [] }],
        requestBody: { required: true, content: json(ref("CartItemInput"), { slug: productSlug(oranges), quantity: 2 }) },
        responses: {
          "200": { description: "The updated cart. The confirmation dialog reads its new line from here.", content: json(ref("Cart"), cartExample) },
          "404": response("ProductNotFound"),
          "409": problem("out-of-stock", "Not enough stock left for this quantity.", { title: "Only 10 left", detail: `${beer.name} has 10 units left.` }),
          "422": invalid("Quantity outside 1–99.", { quantity: "Choose a quantity from 1 to 99." }),
          "429": response("TooManyRequests"),
        },
      },
    },
    "/cart/items/{slug}": {
      parameters: [slugParam],
      patch: {
        tags: ["Cart"],
        operationId: "updateCartItem",
        "x-implemented": true,
        summary: "Change a line's quantity",
        security: [{ sessionCookie: [] }],
        requestBody: { required: true, content: json(ref("QuantityInput"), { quantity: 3 }) },
        responses: {
          "200": { description: "The updated cart.", content: json(ref("Cart")) },
          "404": problem("not-found", "This product isn't in the cart.", { title: "Not in cart" }),
          "409": problem("out-of-stock", "Not enough stock left for this quantity.", { title: "Only 10 left", detail: `${beer.name} has 10 units left.` }),
          "422": invalid("Quantity outside 1–99. Use DELETE to remove a line.", { quantity: "Choose a quantity from 1 to 99." }),
        },
      },
      delete: {
        tags: ["Cart"],
        operationId: "removeCartItem",
        "x-implemented": true,
        summary: "Remove a line",
        security: [{ sessionCookie: [] }],
        responses: {
          "200": { description: "The updated cart.", content: json(ref("Cart")) },
          "404": problem("not-found", "This product isn't in the cart.", { title: "Not in cart" }),
        },
      },
    },
    "/wishlist": {
      get: {
        tags: ["Wishlist"],
        operationId: "getWishlist",
        "x-implemented": true,
        summary: "Saved products",
        description: "Backs `/wishlist` and the header ♡ badge. Today the UI has no save button because nothing persists; this endpoint pair is what would bring it back.",
        security: [{ sessionCookie: [] }],
        responses: { "200": { description: "Saved products, newest first.", content: json(ref("ProductCollection")) } },
      },
    },
    "/wishlist/{slug}": {
      parameters: [slugParam],
      put: {
        tags: ["Wishlist"],
        operationId: "saveToWishlist",
        "x-implemented": true,
        summary: "Save a product",
        description: "Idempotent: saving twice keeps one entry.",
        security: [{ sessionCookie: [] }],
        responses: {
          "200": { description: "The updated wishlist.", content: json(ref("ProductCollection")) },
          "404": response("ProductNotFound"),
          "429": response("TooManyRequests"),
        },
      },
      delete: {
        tags: ["Wishlist"],
        operationId: "removeFromWishlist",
        "x-implemented": true,
        summary: "Remove a saved product",
        description: "Idempotent: removing a product that isn't saved still returns 200.",
        security: [{ sessionCookie: [] }],
        responses: { "200": { description: "The updated wishlist.", content: json(ref("ProductCollection")) } },
      },
    },
    "/recently-viewed": {
      get: {
        tags: ["Recently viewed"],
        operationId: "getRecentlyViewed",
        "x-implemented": true,
        summary: "Recently viewed products",
        description: "Backs `/recently-viewed`, newest first, at most 24.",
        security: [{ sessionCookie: [] }],
        responses: { "200": { description: "Viewed products.", content: json(ref("ProductCollection")) } },
      },
      post: {
        tags: ["Recently viewed"],
        operationId: "recordProductView",
        "x-implemented": true,
        summary: "Record a product view",
        description: "Sent when a product detail page opens. Viewing a product again moves it to the front.",
        security: [{ sessionCookie: [] }],
        requestBody: { required: true, content: json({ type: "object", required: ["slug"], properties: { slug: { type: "string" } } }, { slug: productSlug(mince) }) },
        responses: {
          "204": { description: "Recorded." },
          "404": response("ProductNotFound"),
          "422": invalid("`slug` is missing or empty.", { slug: "Required." }),
          "429": response("TooManyRequests"),
        },
      },
    },
    "/account": {
      get: {
        tags: ["Account"],
        operationId: "getAccount",
        "x-implemented": true,
        summary: "The signed-in shopper",
        description: "Backs `/account`. Guests get 401, and the page shows its empty state.",
        security: [{ sessionCookie: [] }],
        responses: {
          "200": { description: "The account.", content: json(ref("Account"), { email: "you@example.com", firstOrderOffer: { percent: 15, code: "WELCOME15", redeemed: false } }) },
          "401": response("Unauthorized"),
        },
      },
    },
    "/signups": {
      post: {
        tags: ["Account"],
        operationId: "signUpForOffer",
        "x-implemented": true,
        summary: "Sign up for 15% off the first order",
        description: "Backs `SignUpPromo` (\"Get my 15% off\"). It takes only an email. The code is emailed, never returned, and the response is the same whether or not the address was already signed up, so it can't be used to discover accounts.",
        requestBody: { required: true, content: json(ref("SignupInput"), { email: "you@example.com" }) },
        responses: {
          "202": {
            description: "Accepted. The address and a code are stored; this demo sends no email (a real deployment would email the code here).",
            content: json(ref("SignupAccepted"), { message: "You're signed up for 15% off your first order. This demo store doesn't send email, so no code will arrive." }),
          },
          "422": invalid("Not a valid email address.", { email: "Enter a valid email address." }),
          "429": response("TooManyRequests"),
        },
      },
    },
  },
  components: {
    securitySchemes: {
      sessionCookie: {
        type: "apiKey",
        in: "cookie",
        name: "farmart_session",
        description: "HttpOnly session cookie. A guest session is created on first visit, so the cart, wishlist and history work before sign-in.",
      },
      adminBearer: { type: "http", scheme: "bearer", description: "Staff token for catalog management: the server's `FARMART_ADMIN_TOKEN`. Unset means the admin API is closed (401)." },
    },
    responses: {
      BadRequest: problem("bad-request", "Malformed request: the body isn't valid JSON, is larger than 16 KB or doesn't match the schema's types.", { detail: "Unexpected token } in JSON at position 41." }),
      Unauthorized: {
        ...problem("unauthorized", "Missing, invalid or expired credentials."),
        headers: { "WWW-Authenticate": { schema: { type: "string" }, example: 'Bearer realm="farmart"' } },
      },
      Forbidden: problem("forbidden", "Authenticated, but without the staff role needed for catalog management."),
      ProductNotFound: problem("not-found", "No product has this slug.", { title: "Product not found", detail: "No product has the slug `dragon-fruit`." }),
      TooManyRequests: {
        ...problem("rate-limited", "Rate limit exceeded. Retry after `Retry-After` seconds.", { detail: "Try again in 60 seconds." }),
        headers: { "Retry-After": { schema: { type: "integer", minimum: 1 }, example: 60 } },
      },
      InternalError: problem("internal", "Unexpected server error. Every response not listed for an operation uses this shape."),
    },
    schemas: {
      Money: { type: "number", minimum: 0, multipleOf: 0.01, description: "US dollars.", examples: [12.35] },
      Stock: {
        type: "object",
        required: ["total", "sold", "left", "low"],
        properties: {
          total: { type: "integer", minimum: 0 },
          sold: { type: "integer", minimum: 0 },
          left: { type: "integer", minimum: 0 },
          low: { type: "boolean", description: "A quarter or less left. The UI turns the bar red and reads \"Only N left\"." },
        },
      },
      Product: {
        type: "object",
        description: "A product as a `product-card` shows it.",
        required: ["slug", "name", "brand", "category", "emoji", "tile", "price", "rating", "reviewCount"],
        properties: {
          slug: { type: "string", examples: [productEx.slug] },
          name: { type: "string" },
          brand: { type: "string", examples: brandNames.slice(0, 3) },
          category: { type: "string", enum: categoryNames },
          emoji: { type: "string", description: "Stands in for a product photo." },
          tile: { type: "string", enum: tiles, description: "Pastel tile class behind the emoji (DESIGN.md › Product tiles)." },
          price: ref("Money"),
          oldPrice: { oneOf: [ref("Money"), { type: "null" }], description: "Set only when discounted, always above `price`." },
          discountPercent: { type: ["integer", "null"], minimum: 1, maximum: 99, description: "Derived from `oldPrice`; drives the \"Save N%\" pill." },
          rating: { type: "number", minimum: 0, maximum: 5 },
          reviewCount: { type: "integer", minimum: 0 },
          unit: { type: ["string", "null"], examples: ["500g", "1L", "24 pieces / box"] },
          unitPrice: { type: ["string", "null"], description: "Comparable price when `unit` is a single weight or volume.", examples: ["$12.35 / kg"] },
          stock: { oneOf: [ref("Stock"), { type: "null" }], description: "Null when stock isn't tracked." },
        },
        example: productEx,
      },
      ProductDetail: {
        allOf: [
          ref("Product"),
          {
            type: "object",
            required: ["sku"],
            properties: {
              sku: { type: "string", examples: [productSku(oranges)] },
              description: { type: "string", maxLength: DESC_MAX },
              storage: { type: "string" },
            },
          },
        ],
      },
      ProductInput: {
        type: "object",
        description: "The product form. Rules match the form's client-side validation.",
        required: ["name", "brand", "category", "price", "emoji", "tile"],
        properties: {
          name: { type: "string", minLength: 3, maxLength: 80, description: "Must be unique and must not slugify to `new`." },
          brand: { type: "string", minLength: 1, maxLength: PRODUCT_BRAND_MAX },
          category: { type: "string", enum: categoryNames },
          price: { type: "number", exclusiveMinimum: 0, maximum: PRODUCT_PRICE_MAX, multipleOf: 0.01 },
          oldPrice: { type: ["number", "null"], maximum: PRODUCT_PRICE_MAX, multipleOf: 0.01, description: "Must be higher than `price`. Setting it makes the product a deal." },
          unit: { type: ["string", "null"], maxLength: 40 },
          stock: { type: ["integer", "null"], minimum: 0, maximum: PRODUCT_STOCK_MAX },
          emoji: { type: "string", maxLength: PRODUCT_EMOJI_MAX, description: "One emoji." },
          tile: { type: "string", enum: tiles },
          description: { type: "string", maxLength: DESC_MAX },
        },
      },
      Facet: {
        type: "object",
        required: ["value", "count"],
        properties: { value: { type: "string" }, count: { type: "integer", minimum: 0 } },
      },
      ProductPage: {
        type: "object",
        required: ["items", "total", "page", "pageSize", "pages", "facets"],
        properties: {
          items: { type: "array", items: ref("Product") },
          total: { type: "integer", minimum: 0 },
          page: { type: "integer", minimum: 1 },
          pageSize: { type: "integer", minimum: 1 },
          pages: { type: "integer", minimum: 0 },
          facets: {
            type: "object",
            properties: {
              categories: { type: "array", items: ref("Facet") },
              brands: { type: "array", items: ref("Facet") },
              onSale: { type: "integer", minimum: 0, description: "How many results are discounted." },
            },
          },
        },
      },
      ProductCollection: {
        type: "object",
        required: ["items", "count"],
        properties: { items: { type: "array", items: ref("Product") }, count: { type: "integer", minimum: 0 } },
      },
      Category: {
        type: "object",
        required: ["name", "icon", "productCount"],
        properties: {
          name: { type: "string", enum: categoryNames },
          icon: { type: "string" },
          productCount: { type: "integer", minimum: 0 },
        },
      },
      BrandOffer: {
        type: "object",
        required: ["brand", "title", "emoji", "tile"],
        description: "Links to `category` when set, otherwise to the `productBrand` filter.",
        properties: {
          brand: { type: "string" },
          title: { type: "string" },
          emoji: { type: "string" },
          tile: { type: "string" },
          category: { type: ["string", "null"], enum: [...categoryNames, null] },
          productBrand: { type: ["string", "null"] },
        },
      },
      Perk: {
        type: "object",
        required: ["icon", "title", "body"],
        properties: { icon: { type: "string" }, title: { type: "string" }, body: { type: "string" } },
      },
      StoreInfo: {
        type: "object",
        required: ["name", "phone", "supportHours", "freeDeliveryThreshold", "sameDayCutoff", "perks", "deals"],
        properties: {
          name: { type: "string" },
          phone: { type: "string" },
          supportHours: { type: "string" },
          freeDeliveryThreshold: ref("Money"),
          sameDayCutoff: { type: "string", pattern: "^\\d{2}:\\d{2}$", description: "Local time; orders before it arrive the same day." },
          perks: { type: "array", items: ref("Perk") },
          deals: {
            type: "object",
            required: ["bestDealPercent", "refreshesAt"],
            properties: {
              bestDealPercent: { type: "integer", description: "\"Up to N% off\" on the deals card." },
              refreshesAt: { type: "string", format: "date-time", description: "When deal prices next change. A real time, not a countdown that resets." },
            },
          },
        },
      },
      Shelf: {
        type: "object",
        required: ["id", "title", "items"],
        properties: {
          id: { type: "string", enum: [...SHELF_IDS] },
          title: { type: "string", examples: ["Top Saver Today"] },
          items: { type: "array", items: ref("Product") },
          categoryLinks: { type: "array", items: { type: "string" }, description: "Only categories that have products." },
        },
      },
      HomeFeed: {
        type: "object",
        required: ["store", "topSaver", "categories", "featuredBrands", "bestSellers", "newThisWeek"],
        properties: {
          store: ref("StoreInfo"),
          topSaver: ref("Shelf"),
          categories: { type: "array", items: ref("Category") },
          featuredBrands: { type: "array", items: ref("BrandOffer") },
          bestSellers: ref("Shelf"),
          newThisWeek: ref("Shelf"),
        },
      },
      Review: {
        type: "object",
        required: ["author", "rating", "text", "createdAt"],
        properties: {
          author: { type: "string", description: "First name and initial." },
          rating: { type: "integer", minimum: 1, maximum: 5 },
          text: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      ReviewList: {
        type: "object",
        required: ["average", "count", "items"],
        properties: {
          average: { type: "number", minimum: 0, maximum: 5 },
          count: { type: "integer", minimum: 0 },
          items: { type: "array", items: ref("Review") },
        },
      },
      CartLine: {
        type: "object",
        required: ["product", "quantity", "lineTotal"],
        properties: { product: ref("Product"), quantity: { type: "integer", minimum: 1, maximum: 99 }, lineTotal: ref("Money") },
      },
      Cart: {
        type: "object",
        required: ["items", "itemCount", "subtotal", "delivery", "total"],
        properties: {
          items: { type: "array", items: ref("CartLine") },
          itemCount: { type: "integer", minimum: 0, description: "Header cart badge." },
          subtotal: { ...ref("Money"), description: "Header cart total." },
          delivery: {
            type: "object",
            required: ["freeThreshold", "remainingForFree", "fee"],
            properties: {
              freeThreshold: ref("Money"),
              remainingForFree: { ...ref("Money"), description: "0 once delivery is free." },
              fee: ref("Money"),
            },
          },
          total: ref("Money"),
        },
      },
      CartItemInput: {
        type: "object",
        required: ["slug"],
        properties: { slug: { type: "string" }, quantity: { type: "integer", minimum: 1, maximum: 99, default: 1 } },
      },
      QuantityInput: {
        type: "object",
        required: ["quantity"],
        properties: { quantity: { type: "integer", minimum: 1, maximum: 99 } },
      },
      Account: {
        type: "object",
        required: ["email", "firstOrderOffer"],
        properties: {
          email: { type: "string", format: "email" },
          firstOrderOffer: {
            type: "object",
            required: ["percent", "redeemed"],
            properties: { percent: { type: "integer" }, code: { type: ["string", "null"] }, redeemed: { type: "boolean" } },
          },
        },
      },
      SignupInput: {
        type: "object",
        required: ["email"],
        properties: { email: { type: "string", format: "email", maxLength: 254 } },
      },
      SignupAccepted: {
        type: "object",
        required: ["message"],
        properties: { message: { type: "string" } },
      },
      ProblemCode: {
        type: "string",
        enum: Object.keys(problemCodes),
        description: ["Stable, machine-readable error code. Clients branch on this, never on `title`.", "", "| code | status | when |", "| --- | --- | --- |", ...Object.entries(problemCodes).map(([c, v]) => `| \`${c}\` | ${v.status} | ${v.when} |`)].join("\n"),
      },
      Problem: {
        type: "object",
        description: "The one error shape for every non-2xx response: RFC 9457 problem details (`application/problem+json`) plus `code` and `requestId`.",
        required: ["type", "code", "title", "status", "requestId"],
        properties: {
          type: { type: "string", format: "uri", description: "`https://farmart.example/problems/{code}`; a human-readable page about this error." },
          code: ref("ProblemCode"),
          title: { type: "string", description: "Short, human summary. Safe to show in an `alert`." },
          status: { type: "integer", minimum: 400, maximum: 599, description: "Same as the HTTP status." },
          detail: { type: "string", description: "Explanation for this occurrence." },
          instance: { type: "string", description: "The request path that failed.", examples: ["/api/v1/cart/items"] },
          requestId: { type: "string", description: "Also sent as the `X-Request-Id` header. Quote it to support." },
        },
      },
      ValidationProblem: {
        allOf: [
          ref("Problem"),
          {
            type: "object",
            required: ["errors"],
            properties: {
              errors: {
                type: "object",
                description: "Field name → message, shown under the field and in the form's error alert. Nested fields use dot paths (`delivery.slot`).",
                minProperties: 1,
                additionalProperties: { type: "string" },
              },
            },
          },
        ],
      },
    },
  },
};

type Operation = { requestBody?: unknown; responses: Record<string, unknown> };
const methods = ["get", "put", "post", "patch", "delete"] as const;

/** Adds the errors every operation shares, so each path lists only its own: 400 for bodies, `default` 500. */
function withCommonErrors<T extends { paths: Record<string, Partial<Record<(typeof methods)[number], Operation>>> }>(doc: T): T {
  for (const item of Object.values(doc.paths)) {
    for (const m of methods) {
      const op = item[m];
      if (!op) continue;
      const own = op.responses;
      op.responses = {
        ...own,
        ...(op.requestBody && !own["400"] ? { "400": response("BadRequest") } : {}),
        default: response("InternalError"),
      };
      // Keep status codes in ascending order, `default` last.
      op.responses = Object.fromEntries(Object.entries(op.responses).sort(([a], [b]) => (a === "default" ? 1 : b === "default" ? -1 : a.localeCompare(b))));
    }
  }
  return doc;
}

export const openApiSpec = withCommonErrors(spec);

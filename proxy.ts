import { NextResponse, type NextRequest } from "next/server";
import { productExists } from "./app/_lib/db/products";

/**
 * Unknown product slugs must answer with HTTP 404.
 *
 * With `cacheComponents`, `/products/[slug]` sends its prerendered shell (and a
 * 200 status) before the page runs `notFound()`, so the page alone can only
 * produce a "soft 404". Checking the slug here, before rendering starts, and
 * rewriting to a path no route matches makes Next.js serve `app/not-found.tsx`
 * with a real 404. The page's own `notFound()` stays as a fallback.
 *
 * The slug is checked against the products table on every request (Proxy runs on the Node.js runtime, and the
 * lookup is one indexed SQLite query), so products created or renamed through the form or API are known at once.
 * If the database can't be read, the request passes through and the page's `notFound()` decides.
 */
export function proxy(request: NextRequest) {
  const [, , slug] = request.nextUrl.pathname.split("/"); // ["", "products", slug, ...]
  if (!slug || slug === "new") return;
  let known = true;
  try {
    known = productExists(decodeURIComponent(slug));
  } catch (err) {
    console.error("[proxy] product lookup failed", err);
  }
  if (!known) return NextResponse.rewrite(new URL("/_not-found-product", request.url));
}

export const config = {
  matcher: ["/products/:slug", "/products/:slug/edit"],
};

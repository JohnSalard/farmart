import { ApiError, api } from "../../../../_lib/api/http";
import { getWishlist, removeFromWishlist, saveToWishlist } from "../../../../_lib/db/session";

type Ctx = RouteContext<"/api/v1/wishlist/[slug]">;

/** `PUT /api/v1/wishlist/{slug}` (operationId `saveToWishlist`). Idempotent. */
export const PUT = api(async (_req, { ensureSession }, ctx: Ctx) => {
  const { slug } = await ctx.params;
  const list = saveToWishlist(ensureSession(), slug);
  if (!list) throw new ApiError("not-found", `No product has the slug \`${slug}\`.`, { title: "Product not found" });
  return list;
});

/** `DELETE /api/v1/wishlist/{slug}` (operationId `removeFromWishlist`). Idempotent. */
export const DELETE = api(async (_req, { sessionId }, ctx: Ctx) => {
  const { slug } = await ctx.params;
  return sessionId ? removeFromWishlist(sessionId, slug) : getWishlist(null);
});

import { ApiError, api } from "../../../../../_lib/api/http";
import { listReviews } from "../../../../../_lib/db/products";

/** `GET /api/v1/products/{slug}/reviews` (operationId `listProductReviews`). */
export const GET = api(async (_req, _api, ctx: RouteContext<"/api/v1/products/[slug]/reviews">) => {
  const { slug } = await ctx.params;
  const reviews = listReviews(slug);
  if (!reviews) throw new ApiError("not-found", `No product has the slug \`${slug}\`.`, { title: "Product not found" });
  return reviews;
});

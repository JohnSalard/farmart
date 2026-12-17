import { ApiError, api } from "../../../../../_lib/api/http";
import { listRelatedProducts } from "../../../../../_lib/db/products";

/** `GET /api/v1/products/{slug}/related?limit=` (operationId `listRelatedProducts`). */
export const GET = api(async (req, _api, ctx: RouteContext<"/api/v1/products/[slug]/related">) => {
  const { slug } = await ctx.params;
  const raw = req.nextUrl.searchParams.get("limit");
  const limit = raw === null || raw === "" ? 6 : Number(raw);
  if (!Number.isInteger(limit) || limit < 1 || limit > 12) throw new ApiError("bad-request", "`limit` must be a whole number from 1 to 12.");
  const items = listRelatedProducts(slug, limit);
  if (!items) throw new ApiError("not-found", `No product has the slug \`${slug}\`.`, { title: "Product not found" });
  return items;
});

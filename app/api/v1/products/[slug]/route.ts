import { ApiError, api, requireAdmin } from "../../../../_lib/api/http";
import { validateProductInput } from "../../../../_lib/api/productInput";
import { revalidateCatalog } from "../../../../_lib/api/revalidate";
import { getProductDetail, updateProduct } from "../../../../_lib/db/products";
import { categoryNames } from "../../../../_lib/db/queries";

type Ctx = RouteContext<"/api/v1/products/[slug]">;
const notFound = (slug: string) => new ApiError("not-found", `No product has the slug \`${slug}\`.`, { title: "Product not found" });

/** `GET /api/v1/products/{slug}` (operationId `getProduct`). */
export const GET = api(async (_req, _api, ctx: Ctx) => {
  const { slug } = await ctx.params;
  const product = getProductDetail(slug);
  if (!product) throw notFound(slug);
  return product;
});

/** `PUT /api/v1/products/{slug}` (operationId `updateProduct`, admin bearer token). Renaming changes the slug. */
export const PUT = api(async (req, { body }, ctx: Ctx) => {
  requireAdmin(req);
  const { slug } = await ctx.params;
  const input = validateProductInput(await body(), categoryNames());
  if (!input.ok) {
    const n = Object.keys(input.errors).length;
    throw new ApiError("validation", undefined, { title: `Please fix ${n} ${n === 1 ? "field" : "fields"} before saving.`, errors: input.errors });
  }
  const result = updateProduct(slug, input.value);
  if (!result.ok) throw result.reason === "not-found" ? notFound(slug) : new ApiError("slug-conflict", result.detail);
  revalidateCatalog();
  return result.product;
});

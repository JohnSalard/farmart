import { ApiError, api, Reply, requireAdmin } from "../../../_lib/api/http";
import { validateProductInput } from "../../../_lib/api/productInput";
import { parseProductQuery } from "../../../_lib/api/productQuery";
import { revalidateCatalog } from "../../../_lib/api/revalidate";
import { createProduct } from "../../../_lib/db/products";
import { categoryNames, searchProducts } from "../../../_lib/db/queries";

/**
 * `GET /api/v1/products` (operationId `listProducts`): search, filter, sort and page the catalog, with facet
 * counts for the sidebar. Malformed parameters answer `400 bad-request`.
 */
export const GET = api((req) => searchProducts(parseProductQuery(req.nextUrl.searchParams, categoryNames())));

/** `POST /api/v1/products` (operationId `createProduct`, admin bearer token). */
export const POST = api(async (req, { body }) => {
  requireAdmin(req);
  const input = validateProductInput(await body(), categoryNames());
  if (!input.ok) {
    const n = Object.keys(input.errors).length;
    throw new ApiError("validation", undefined, { title: `Please fix ${n} ${n === 1 ? "field" : "fields"} before saving.`, errors: input.errors });
  }
  const result = createProduct(input.value);
  if (!result.ok) throw new ApiError("slug-conflict", result.reason === "slug-conflict" ? result.detail : undefined);
  revalidateCatalog();
  return new Reply(201, result.product, { Location: `/api/v1/products/${result.product.slug}` });
});

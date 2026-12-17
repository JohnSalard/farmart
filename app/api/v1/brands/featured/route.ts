import { api } from "../../../../_lib/api/http";
import { listFeaturedBrands } from "../../../../_lib/db/queries";

/** `GET /api/v1/brands/featured` (operationId `listFeaturedBrands`). */
export const GET = api(() => listFeaturedBrands());

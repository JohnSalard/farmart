import { api } from "../../../_lib/api/http";
import { listCategories } from "../../../_lib/db/queries";

/** `GET /api/v1/categories` (operationId `listCategories`). */
export const GET = api(() => listCategories());

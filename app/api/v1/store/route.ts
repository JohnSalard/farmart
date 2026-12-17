import { api } from "../../../_lib/api/http";
import { getStore } from "../../../_lib/db/queries";

/** `GET /api/v1/store` (operationId `getStore`). */
export const GET = api(() => getStore());

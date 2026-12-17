import { api } from "../../../_lib/api/http";
import { getHomeFeed } from "../../../_lib/db/queries";

/** `GET /api/v1/home` (operationId `getHomeFeed`): everything the home page shows, in one call. */
export const GET = api(() => getHomeFeed());

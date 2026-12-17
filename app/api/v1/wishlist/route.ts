import { api } from "../../../_lib/api/http";
import { getWishlist } from "../../../_lib/db/session";

/** `GET /api/v1/wishlist` (operationId `getWishlist`): saved products, newest first. */
export const GET = api((_req, { sessionId }) => getWishlist(sessionId));

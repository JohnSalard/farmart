import { api } from "../../../_lib/api/http";
import { getCart } from "../../../_lib/db/session";

/** `GET /api/v1/cart` (operationId `getCart`). A first visit gets an empty cart, not a 404. */
export const GET = api((_req, { sessionId }) => getCart(sessionId));

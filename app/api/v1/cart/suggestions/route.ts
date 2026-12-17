import { api } from "../../../../_lib/api/http";
import { getCartSuggestions } from "../../../../_lib/db/session";

/** `GET /api/v1/cart/suggestions` (operationId `getCartSuggestions`): what would take the cart to free delivery. */
export const GET = api((_req, { sessionId }) => getCartSuggestions(sessionId));

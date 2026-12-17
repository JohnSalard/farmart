import { cartError } from "../../../../_lib/api/cartErrors";
import { api } from "../../../../_lib/api/http";
import { quantity, slug } from "../../../../_lib/api/validate";
import { addToCart } from "../../../../_lib/db/session";

/** `POST /api/v1/cart/items` (operationId `addCartItem`): `{ slug, quantity = 1 }`. Starts a guest session if needed. */
export const POST = api(async (_req, { body, ensureSession }) => {
  const b = await body();
  const s = slug(b.slug);
  const result = addToCart(ensureSession(), s, quantity(b.quantity, 1));
  if (!result.ok) throw cartError(result, s);
  return result.cart;
});

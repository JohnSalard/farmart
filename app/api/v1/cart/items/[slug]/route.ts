import { cartError } from "../../../../../_lib/api/cartErrors";
import { api } from "../../../../../_lib/api/http";
import { quantity } from "../../../../../_lib/api/validate";
import { removeFromCart, setCartQuantity } from "../../../../../_lib/db/session";

type Ctx = RouteContext<"/api/v1/cart/items/[slug]">;

/** `PATCH /api/v1/cart/items/{slug}` (operationId `updateCartItem`): `{ quantity }`, 1–99. */
export const PATCH = api(async (_req, { body, sessionId }, ctx: Ctx) => {
  const { slug } = await ctx.params;
  const result = setCartQuantity(sessionId, slug, quantity((await body()).quantity));
  if (!result.ok) throw cartError(result, slug);
  return result.cart;
});

/** `DELETE /api/v1/cart/items/{slug}` (operationId `removeCartItem`). */
export const DELETE = api(async (_req, { sessionId }, ctx: Ctx) => {
  const { slug } = await ctx.params;
  const result = removeFromCart(sessionId, slug);
  if (!result.ok) throw cartError(result, slug);
  return result.cart;
});

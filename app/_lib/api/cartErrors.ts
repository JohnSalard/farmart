import type { CartWrite } from "../db/session";
import { ApiError } from "./http";

/** Maps a failed cart write to its problem response. */
export function cartError(result: Exclude<CartWrite, { ok: true }>, slug: string) {
  switch (result.reason) {
    case "not-found":
      return new ApiError("not-found", `No product has the slug \`${slug}\`.`, { title: "Product not found" });
    case "not-in-cart":
      return new ApiError("not-found", `\`${slug}\` isn't in your cart.`, { title: "Not in cart" });
    case "out-of-stock":
      return new ApiError("out-of-stock", `${result.name} has ${result.left} ${result.left === 1 ? "unit" : "units"} left.`, {
        title: result.left === 0 ? "Sold out" : `Only ${result.left} left`,
      });
  }
}

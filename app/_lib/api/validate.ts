import { ApiError } from "./http";
import { CART_QTY_MAX } from "./types";

/** `422 validation` for one field, in the same shape the product form gets. */
export const invalid = (field: string, message: string) => new ApiError("validation", undefined, { title: "Please fix 1 field.", errors: { [field]: message } });

export function quantity(value: unknown, fallback?: number) {
  const q = value === undefined && fallback !== undefined ? fallback : value;
  if (typeof q !== "number" || !Number.isInteger(q) || q < 1 || q > CART_QTY_MAX) throw invalid("quantity", `Choose a quantity from 1 to ${CART_QTY_MAX}.`);
  return q;
}

export function slug(value: unknown) {
  if (typeof value !== "string" || !value.trim()) throw invalid("slug", "Required.");
  return value.trim();
}

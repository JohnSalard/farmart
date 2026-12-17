"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { validateProductInput, type ProductInputErrors } from "./api/productInput";
import { CATEGORIES_TAG, PRODUCTS_TAG } from "./data";
import { createProduct, updateProduct } from "./db/products";
import { categoryNames } from "./db/queries";

export type SaveProductResult =
  | { ok: true; slug: string; name: string }
  | { ok: false; errors: ProductInputErrors; message?: string };

/** The form has no sign-in, so a production server refuses its writes unless the operator opts in. */
const formWritesEnabled = () => process.env.NODE_ENV !== "production" || process.env.FARMART_PUBLIC_FORM === "1";

/**
 * Saves the product form (`/products/new`, `/products/{slug}/edit`). The same validation and writes as
 * `POST`/`PUT /api/v1/products`, called in-process, so the browser never holds the admin token. The demo has no
 * sign-in, so anyone who can open the form can save where form writes are enabled (see `formWritesEnabled`); the
 * HTTP API itself requires `FARMART_ADMIN_TOKEN`.
 * `updateTag` makes the next render read the new data (read-your-own-writes).
 *
 * Renaming a product changes its slug, so the edit page the form sits on stops existing (the refresh would show
 * "Page not found"). In that case the action redirects to the product's new page instead of returning.
 */
export async function saveProduct(slug: string | null, raw: unknown): Promise<SaveProductResult> {
  if (!formWritesEnabled()) {
    return { ok: false, errors: {}, message: "Saving from this form is turned off on this server, so nothing was saved." };
  }
  const input = validateProductInput(raw, categoryNames());
  if (!input.ok) return { ok: false, errors: input.errors };
  const result = slug ? updateProduct(slug, input.value) : createProduct(input.value);
  if (!result.ok) {
    return result.reason === "not-found"
      ? { ok: false, errors: {}, message: "This product no longer exists. It may have been renamed or removed." }
      : { ok: false, errors: { name: result.detail } };
  }
  updateTag(PRODUCTS_TAG);
  updateTag(CATEGORIES_TAG);
  if (slug && result.product.slug !== slug) redirect(`/products/${result.product.slug}`);
  return { ok: true, slug: result.product.slug, name: result.product.name };
}

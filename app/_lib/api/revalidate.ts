import { revalidateTag } from "next/cache";
import { CATEGORIES_TAG, PRODUCTS_TAG } from "../data";

/**
 * After a product write through the HTTP API: mark the cached product pages and header categories stale
 * (`"max"`, stale-while-revalidate), so the next visit triggers a re-render and the one after shows the change.
 * The form's Server Action uses `updateTag` instead, which the saving user sees at once.
 *
 * Not `{ expire: 0 }`: an entry that expires immediately counts as too short-lived to prerender, so the
 * product pages (which have no `<Suspense>` around their cached data) failed with NEXT_STATIC_GEN_BAILOUT (500).
 */
export function revalidateCatalog() {
  revalidateTag(PRODUCTS_TAG, "max");
  revalidateTag(CATEGORIES_TAG, "max");
}

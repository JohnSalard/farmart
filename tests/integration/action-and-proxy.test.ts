/**
 * The product form's `saveProduct` Server Action and the `proxy.ts` slug check, run against the database.
 */
import { updateTag } from "next/cache";
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { proxy } from "../../proxy";
import { saveProduct } from "../../app/_lib/actions";
import { CATEGORIES_TAG, PRODUCTS_TAG } from "../../app/_lib/data";
import { getProductDetail, productExists } from "../../app/_lib/db/products";
import { SLUG, validInput } from "../helpers";

/** The form sends string values. */
const formValues = (over: Record<string, string> = {}) => ({
  name: "Pink Lady Apples 1kg", brand: "Sunny Grove", category: "Fruits & Vegetables", price: "3.20", oldPrice: "",
  unit: "1kg", stock: "40", emoji: "🍎", tile: "bg-red-50", description: "", ...over,
});

/** Next.js redirects by throwing an error whose digest carries the target. */
async function redirectTarget(run: () => Promise<unknown>) {
  try {
    await run();
  } catch (err) {
    const digest = (err as { digest?: string }).digest ?? "";
    if (digest.startsWith("NEXT_REDIRECT")) return digest.split(";")[2];
    throw err;
  }
  return null;
}

describe("saveProduct (Server Action)", () => {
  it("creates a product without an admin token and refreshes the cached pages", async () => {
    const result = await saveProduct(null, formValues());
    expect(result).toEqual({ ok: true, slug: "pink-lady-apples-1kg", name: "Pink Lady Apples 1kg" });
    expect(getProductDetail("pink-lady-apples-1kg")).toMatchObject({ price: 3.2, stock: { total: 40, left: 40 } });
    expect(updateTag).toHaveBeenCalledWith(PRODUCTS_TAG);
    expect(updateTag).toHaveBeenCalledWith(CATEGORIES_TAG);
  });

  it("refuses writes on a production server unless FARMART_PUBLIC_FORM is 1", async () => {
    vi.stubEnv("NODE_ENV", "production");
    try {
      expect(await saveProduct(null, formValues())).toMatchObject({ ok: false, message: expect.stringContaining("turned off") });
      expect(productExists("pink-lady-apples-1kg")).toBe(false);
      vi.stubEnv("FARMART_PUBLIC_FORM", "1");
      expect(await saveProduct(null, formValues())).toMatchObject({ ok: true });
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("returns field errors from validation and from the database, writing nothing", async () => {
    expect(await saveProduct(null, formValues({ price: "0" }))).toEqual({ ok: false, errors: { price: "Enter a price greater than $0." } });
    expect(await saveProduct(null, formValues({ category: "Toys" }))).toEqual({ ok: false, errors: { category: "Choose a category from the list." } });
    const dup = await saveProduct(null, formValues({ name: getProductDetail(SLUG.oranges)!.name }));
    expect(dup).toMatchObject({ ok: false, errors: { name: expect.stringContaining("already exists") } });
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("edits in place and returns the result", async () => {
    const name = getProductDetail(SLUG.milk)!.name;
    const result = await saveProduct(SLUG.milk, { ...validInput({ name, price: 2.5, oldPrice: null }) });
    expect(result).toEqual({ ok: true, slug: SLUG.milk, name });
    expect(getProductDetail(SLUG.milk)!.price).toBe(2.5);
  });

  it("redirects to the new page after a rename, because the old edit URL is gone", async () => {
    const target = await redirectTarget(() => saveProduct(SLUG.milk, validInput({ name: "Whole Milk 2L" })));
    expect(target).toBe("/products/whole-milk-2l");
    expect(productExists(SLUG.milk)).toBe(false);
    expect(updateTag).toHaveBeenCalledWith(PRODUCTS_TAG);
  });

  it("explains when the product was removed or renamed meanwhile", async () => {
    expect(await saveProduct("nope", validInput())).toEqual({
      ok: false,
      errors: {},
      message: "This product no longer exists. It may have been renamed or removed.",
    });
  });
});

describe("proxy", () => {
  const run = (path: string) => proxy(new NextRequest(`http://localhost${path}`));
  const rewrittenTo = (res: Response | undefined) => res?.headers.get("x-middleware-rewrite") ?? null;

  it("lets known products, their edit pages and /products/new through", () => {
    expect(run(`/products/${SLUG.oranges}`)).toBeUndefined();
    expect(run(`/products/${SLUG.oranges}/edit`)).toBeUndefined();
    expect(run("/products/new")).toBeUndefined();
  });

  it("rewrites unknown slugs to the 404 page", () => {
    expect(rewrittenTo(run("/products/dragon-fruit"))).toBe("http://localhost/_not-found-product");
    expect(rewrittenTo(run("/products/dragon-fruit/edit"))).toBe("http://localhost/_not-found-product");
  });

  it("knows products created and renamed after startup at once", async () => {
    expect(rewrittenTo(run("/products/pink-lady-apples-1kg"))).not.toBeNull();
    await saveProduct(null, formValues());
    expect(run("/products/pink-lady-apples-1kg")).toBeUndefined();
    await redirectTarget(() => saveProduct("pink-lady-apples-1kg", formValues({ name: "Pink Lady Apples 2kg" })));
    expect(rewrittenTo(run("/products/pink-lady-apples-1kg"))).not.toBeNull();
    expect(run("/products/pink-lady-apples-2kg")).toBeUndefined();
  });

  it("decodes percent-encoded slugs", () => {
    expect(run(`/products/${encodeURIComponent(SLUG.oranges)}`)).toBeUndefined();
  });
});

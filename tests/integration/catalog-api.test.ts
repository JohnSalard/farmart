/**
 * Catalog reads and the admin product API through the real Route Handlers, including token checks, validation,
 * slug conflicts, renames and cache invalidation.
 */
import { revalidateTag } from "next/cache";
import { describe, expect, it } from "vitest";
import * as product from "../../app/api/v1/products/[slug]/route";
import * as related from "../../app/api/v1/products/[slug]/related/route";
import * as reviews from "../../app/api/v1/products/[slug]/reviews/route";
import * as products from "../../app/api/v1/products/route";
import { CATEGORIES_TAG, PRODUCTS_TAG } from "../../app/_lib/data";
import { productExists } from "../../app/_lib/db/products";
import { Client, SLUG, validInput } from "../helpers";

const TOKEN = "test-admin-token";
const admin = { Authorization: `Bearer ${TOKEN}` };
const create = (body: unknown, headers: Record<string, string> = admin) =>
  new Client().call(products.POST, { method: "POST", path: "/products", body, headers });
const update = (slug: string, body: unknown, headers: Record<string, string> = admin) =>
  new Client().call(product.PUT, { method: "PUT", path: `/products/${slug}`, params: { slug }, body, headers });

describe("product reads", () => {
  it("returns product detail, or 404", async () => {
    const ok = await new Client().call(product.GET, { path: `/products/${SLUG.oranges}`, params: { slug: SLUG.oranges } });
    expect(ok.status).toBe(200);
    expect(ok.json).toMatchObject({ slug: SLUG.oranges, sku: "FM-BLOOD-1235", description: expect.any(String), storage: expect.any(String) });
    const missing = await new Client().call(product.GET, { path: "/products/nope", params: { slug: "nope" } });
    expect(missing).toMatchObject({ status: 404, json: { code: "not-found", title: "Product not found" } });
  });

  it("lists related products with a 1-12 limit", async () => {
    const call = (qs: string, slug: string = SLUG.oranges) =>
      new Client().call(related.GET, { path: `/products/${slug}/related${qs}`, params: { slug } });
    expect((await call("")).json).toHaveLength(6);
    expect((await call("?limit=3")).json).toHaveLength(3);
    for (const qs of ["?limit=0", "?limit=13", "?limit=2.5", "?limit=x"]) expect((await call(qs)).status, qs).toBe(400);
    expect((await call("", "nope")).status).toBe(404);
  });

  it("lists reviews, or 404", async () => {
    const ok = await new Client().call(reviews.GET, { path: `/products/${SLUG.oranges}/reviews`, params: { slug: SLUG.oranges } });
    expect(ok.json).toMatchObject({ average: expect.any(Number), count: expect.any(Number), items: expect.any(Array) });
    expect((await new Client().call(reviews.GET, { path: "/products/nope/reviews", params: { slug: "nope" } })).status).toBe(404);
  });

  it("searches, and rejects bad parameters with 400", async () => {
    const found = await new Client().call(products.GET, { path: "/products?q=blood" });
    expect(found.json.items.map((p: { slug: string }) => p.slug)).toContain(SLUG.oranges);
    const bad = await new Client().call(products.GET, { path: "/products?sort=cheapest" });
    expect(bad).toMatchObject({ status: 400, json: { code: "bad-request" } });
  });
});

describe("admin token", () => {
  it("closes the admin API when FARMART_ADMIN_TOKEN is unset", async () => {
    const res = await create(validInput());
    expect(res.status).toBe(401);
    expect(res.json.detail).toContain("FARMART_ADMIN_TOKEN");
    expect(res.headers.get("www-authenticate")).toBe('Bearer realm="farmart"');
    expect(productExists("honeycrisp-apples")).toBe(false);
  });

  it("rejects a missing or wrong token before reading the body", async () => {
    process.env.FARMART_ADMIN_TOKEN = TOKEN;
    for (const headers of [{}, { Authorization: "Bearer wrong" }] as Record<string, string>[]) {
      expect((await create(validInput(), headers)).status).toBe(401);
      expect((await update(SLUG.oranges, { not: "valid" }, headers)).status).toBe(401);
    }
  });
});

describe("POST /products", () => {
  it("creates a product: 201, Location, searchable, caches invalidated", async () => {
    process.env.FARMART_ADMIN_TOKEN = TOKEN;
    const res = await create(validInput());
    expect(res.status).toBe(201);
    expect(res.headers.get("location")).toBe("/api/v1/products/honeycrisp-apples");
    expect(res.json).toMatchObject({ slug: "honeycrisp-apples", price: 4.5, oldPrice: 5.5, discountPercent: 18 });
    expect(revalidateTag).toHaveBeenCalledWith(PRODUCTS_TAG, "max");
    expect(revalidateTag).toHaveBeenCalledWith(CATEGORIES_TAG, "max");

    const search = await new Client().call(products.GET, { path: "/products?q=honeycrisp" });
    expect(search.json.total).toBe(1);
  });

  it("answers 422 with the form's field errors, and writes nothing", async () => {
    process.env.FARMART_ADMIN_TOKEN = TOKEN;
    const res = await create(validInput({ price: 0, category: "Toys" }));
    expect(res.status).toBe(422);
    expect(res.json).toMatchObject({
      code: "validation",
      title: "Please fix 2 fields before saving.",
      errors: { price: "Enter a price greater than $0.", category: "Choose a category from the list." },
    });
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("answers 409 for a duplicate name or the reserved slug", async () => {
    process.env.FARMART_ADMIN_TOKEN = TOKEN;
    await create(validInput());
    expect((await create(validInput())).json).toMatchObject({ status: 409, code: "slug-conflict" });
    expect((await create(validInput({ name: "New" }))).json.detail).toContain("/products/new");
  });
});

describe("PUT /products/{slug}", () => {
  it("renames a product: new slug served, old slug gone", async () => {
    process.env.FARMART_ADMIN_TOKEN = TOKEN;
    const res = await update(SLUG.oranges, validInput({ name: "Blood Oranges 2kg", price: 8, oldPrice: null }));
    expect(res).toMatchObject({ status: 200, json: { slug: "blood-oranges-2kg", price: 8, oldPrice: null } });
    expect(productExists(SLUG.oranges)).toBe(false);
    expect((await update(SLUG.oranges, validInput())).status).toBe(404);
    expect(revalidateTag).toHaveBeenCalledWith(PRODUCTS_TAG, "max");
  });

  it("answers 409 when taking another product's name, and 422 for invalid input", async () => {
    process.env.FARMART_ADMIN_TOKEN = TOKEN;
    expect((await update(SLUG.milk, validInput({ name: "Clotted Cookies" }))).status).toBe(409);
    expect((await update(SLUG.milk, validInput({ price: 8 }))).json.errors).toEqual({ oldPrice: "Original price must be higher than the price." });
  });
});

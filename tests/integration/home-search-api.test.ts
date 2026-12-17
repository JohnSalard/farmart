/**
 * The home-page and search endpoints (`/store`, `/home`, `/categories`, `/brands/featured`, `/shelves/{shelf}`,
 * `GET /products`) through the real Route Handlers, checked against the seeded catalog.
 */
import { describe, expect, it } from "vitest";
import * as brands from "../../app/api/v1/brands/featured/route";
import * as categories from "../../app/api/v1/categories/route";
import { db } from "../../app/_lib/db/client";
import * as home from "../../app/api/v1/home/route";
import * as products from "../../app/api/v1/products/route";
import * as shelf from "../../app/api/v1/shelves/[shelf]/route";
import * as store from "../../app/api/v1/store/route";
import { SHELF_IDS } from "../../app/_lib/api/types";
import { Client, seed } from "../helpers";

const allProducts = seed.products;
const catalogCategories = seed.categories;

type Item = { slug: string; name: string; brand: string; category: string; price: number; rating: number; oldPrice: number | null };
const get = (handler: unknown, path: string, params: Record<string, string> = {}) => new Client().call(handler, { path, params });
const search = async (qs: string) => (await get(products.GET, `/products?${qs}`)).json;

describe("store, categories, brands", () => {
  it("serves the store settings with a refresh time in the future", async () => {
    const { json } = await get(store.GET, "/store");
    expect(json).toMatchObject({ name: "Farmart Grocery", phone: "(800) 332-6566" });
    expect(new Date(json.deals.refreshesAt).getTime()).toBeGreaterThan(Date.now());
    expect(json.deals.bestDealPercent).toBeGreaterThan(0);
  });

  it("lists every category with its product count", async () => {
    const { json } = await get(categories.GET, "/categories");
    expect(json.map((c: { name: string }) => c.name)).toEqual(catalogCategories.map((c) => c.name));
    for (const c of json) expect(c.productCount, c.name).toBe(allProducts.filter((p) => p.category === c.name).length);
  });

  it("lists featured brands, each linking to a category or a brand filter", async () => {
    const { json } = await get(brands.GET, "/brands/featured");
    expect(json.length).toBeGreaterThan(0);
    for (const b of json) expect(b.category ?? b.productBrand, b.brand).toBeTruthy();
  });
});

describe("home feed and shelves", () => {
  it("returns every home section", async () => {
    const { status, json } = await get(home.GET, "/home");
    expect(status).toBe(200);
    expect(Object.keys(json).sort()).toEqual(["bestSellers", "categories", "featuredBrands", "newThisWeek", "store", "topSaver"]);
    expect(json.topSaver.items.length).toBeGreaterThan(0);
  });

  it.each(SHELF_IDS)("serves shelf %s, linking only to stocked categories", async (id) => {
    const { json } = await get(shelf.GET, `/shelves/${id}`, { shelf: id });
    expect(json.id).toBe(id);
    for (const c of json.categoryLinks) expect(allProducts.some((p) => p.category === c), c).toBe(true);
  });

  it("404s for an unknown shelf", async () => {
    expect((await get(shelf.GET, "/shelves/nope", { shelf: "nope" })).status).toBe(404);
  });
});

describe("GET /products", () => {
  it("pages through the whole catalog", async () => {
    const page1 = await search("pageSize=5");
    expect(page1).toMatchObject({ total: allProducts.length, page: 1, pageSize: 5, pages: Math.ceil(allProducts.length / 5) });
    expect(page1.items).toHaveLength(5);
    const last = await search(`pageSize=5&page=${page1.pages}`);
    expect(last.items).toHaveLength(allProducts.length - 5 * (page1.pages - 1));
    expect((await search("page=99")).items).toEqual([]);
  });

  it("matches q against name and brand, case-insensitively, with LIKE wildcards escaped", async () => {
    const byBrand = allProducts[0].brand;
    const res = await search(`q=${encodeURIComponent(byBrand.toUpperCase())}&pageSize=48`);
    expect(res.items.every((p: Item) => `${p.name} ${p.brand}`.toLowerCase().includes(byBrand.toLowerCase()))).toBe(true);
    expect(res.total).toBeGreaterThan(0);
    // "%" and "_" match themselves, not "anything": only names like "British Beef Mince (10% Fat)".
    const literal = (ch: string) => allProducts.filter((p) => `${p.name} ${p.brand}`.includes(ch)).length;
    expect(literal("%")).toBeLessThan(allProducts.length);
    expect((await search("q=%25")).total).toBe(literal("%"));
    expect((await search("q=_")).total).toBe(literal("_"));
  });

  it("combines filters with AND and repeated values with OR", async () => {
    const [a, b] = catalogCategories.map((c) => c.name).filter((c) => allProducts.some((p) => p.category === c));
    const both = await search(`category=${encodeURIComponent(a)}&category=${encodeURIComponent(b)}&pageSize=48`);
    expect(both.total).toBe(allProducts.filter((p) => p.category === a || p.category === b).length);
    const onSale = await search(`category=${encodeURIComponent(a)}&sale=1&pageSize=48`);
    expect(onSale.items.every((p: Item) => p.category === a && p.oldPrice !== null)).toBe(true);
    const range = await search("minPrice=5&maxPrice=10&minRating=4&pageSize=48");
    expect(range.items.every((p: Item) => p.price >= 5 && p.price <= 10 && p.rating >= 4)).toBe(true);
  });

  it("computes disjunctive facets: a facet ignores its own filter", async () => {
    const all = await search("");
    const a = all.facets.categories[0].value;
    const filtered = await search(`category=${encodeURIComponent(a)}`);
    expect(filtered.facets.categories).toEqual(all.facets.categories); // still shows the other categories
    expect(filtered.facets.brands.reduce((n: number, f: { count: number }) => n + f.count, 0)).toBe(filtered.total);
  });

  it.each([
    ["price-asc", (x: Item, y: Item) => x.price <= y.price],
    ["price-desc", (x: Item, y: Item) => x.price >= y.price],
    ["rating", (x: Item, y: Item) => x.rating >= y.rating],
    ["name", (x: Item, y: Item) => x.name.localeCompare(y.name) <= 0],
  ])("sorts by %s", async (sort, inOrder) => {
    const { items } = await search(`sort=${sort}&pageSize=48`);
    for (let i = 1; i < items.length; i++) expect(inOrder(items[i - 1], items[i]), `${items[i - 1].name} → ${items[i].name}`).toBe(true);
  });

  it("answers with empty shelves and lists, not errors, before any starter data is loaded", async () => {
    for (const t of ["reviews", "shelf_items", "shelves", "brand_offers", "perks", "products", "categories"]) db().exec(`DELETE FROM ${t}`);
    const c = new Client();
    const feed = await c.call(home.GET, { path: "/home" });
    expect(feed.status).toBe(200);
    expect(feed.json.topSaver).toMatchObject({ id: "top-saver", items: [] });
    expect(feed.json.categories).toEqual([]);
    expect((await c.call(shelf.GET, { path: "/shelves/best-sellers", params: { shelf: "best-sellers" } })).json.items).toEqual([]);
    expect((await c.call(products.GET, { path: "/products" })).json).toMatchObject({ total: 0, items: [] });
    expect((await c.call(store.GET, { path: "/store" })).json).toMatchObject({ name: "Farmart Grocery", deals: { bestDealPercent: 0 } });
  });
});

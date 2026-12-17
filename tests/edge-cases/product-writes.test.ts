/**
 * Edge cases in product writes (form, Server Action and admin API): extreme numbers, rounding, text limits and
 * names the slug rule can't carry. Each `it.fails` states the correct behaviour and passes only while the bug
 * exists; see docs/EDGE-CASES.md. When a fix turns one red, change it to `it`.
 */
import { beforeEach, describe, expect, it } from "vitest";
import { GET as listProducts, POST as createProductRoute } from "../../app/api/v1/products/route";
import type { ProductInputDto } from "../../app/_lib/api/types";
import { createProduct, getProductDetail, getProductInput, updateProduct } from "../../app/_lib/db/products";
import { unitPrice } from "../../app/data/catalog";
import { Client, validInput } from "../helpers";

const TOKEN = "edge-token";
const client = new Client();
const auth = { Authorization: `Bearer ${TOKEN}` };

beforeEach(() => {
  process.env.FARMART_ADMIN_TOKEN = TOKEN;
});

const create = (over: Partial<ProductInputDto>) =>
  client.call(createProductRoute, { method: "POST", path: "/products", body: validInput(over), headers: auth });
const createRaw = (field: string, literal: string) =>
  client.call(createProductRoute, {
    method: "POST",
    path: "/products",
    rawBody: JSON.stringify(validInput({ oldPrice: null })).replace(new RegExp(`"${field}":[^,}]+`), `"${field}":${literal}`),
    headers: auth,
  });
const list = () => client.call(listProducts, { path: "/products?pageSize=48" });

describe("numbers", () => {
  it("E01:a huge price is rejected and the catalog stays readable", async () => {
    const res = await create({ price: 1e15, oldPrice: null });
    expect((await list()).status).toBe(200);
    expect(res.status).toBe(422);
  });

  it("E02:a huge stock is rejected and the catalog stays readable", async () => {
    const res = await create({ stock: 1e17 });
    expect((await list()).status).toBe(200);
    expect(res.status).toBe(422);
  });

  it("E03:a price of 1e999 (parsed as Infinity) is rejected", async () => {
    const res = await createRaw("price", "1e999");
    expect(res.status).toBe(422);
  });

  it("E04:a price that rounds to 0 cents is a validation error, not a 500", async () => {
    expect((await create({ price: 0.001, oldPrice: null })).status).toBe(422);
  });

  it("E05:prices that round to the same cent are a validation error, not a 500", async () => {
    expect((await create({ price: 1.001, oldPrice: 1.004 })).status).toBe(422);
  });

  it.fails("E06: a zero pack size has no unit price", () => {
    expect(unitPrice({ price: 4.5, unit: "0g" })).toBeUndefined();
  });

  it.fails("E07: a product that isn't free never shows as 100% off", () => {
    createProduct(validInput({ name: "Almost Free", price: 0.01, oldPrice: 100 }));
    expect(getProductDetail("almost-free")!.discountPercent).toBe(99);
  });

  it.fails("E08: units sold survive turning stock tracking off and on again", () => {
    const slug = "blood-oranges-1kg-net";
    const sold = getProductDetail(slug)!.stock!.sold;
    expect(sold).toBeGreaterThan(0);
    const input = getProductInput(slug)!;
    updateProduct(slug, { ...input, stock: null });
    updateProduct(slug, input);
    expect(getProductDetail(slug)!.stock!.sold).toBe(sold);
  });
});

describe("text", () => {
  it("E09: an oversized brand is rejected", async () => {
    expect((await create({ brand: "x".repeat(10_000) })).status).toBe(422);
  });

  it("E10: product art longer than one emoji is rejected", async () => {
    expect((await create({ emoji: "not an emoji ".repeat(500) })).status).toBe(422);
  });

  it.fails("E11: a Thai product name can be saved", async () => {
    expect((await create({ name: "นมสดพาสเจอร์ไรส์" })).status).toBe(201);
  });

  it.fails("E12: two different Thai names that share a Latin word can both be saved", async () => {
    expect((await create({ name: "นมสด Meiji" })).status).toBe(201);
    expect((await create({ name: "โยเกิร์ต Meiji" })).status).toBe(201);
  });
});

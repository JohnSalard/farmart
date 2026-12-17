/**
 * Edge cases in request handling: sign-up rate limiting, look-alike shelf ids, guest sessions created by failed
 * writes, undecodable product URLs and non-ASCII search. Each `it.fails` states the correct behaviour and passes
 * only while the bug exists; see docs/EDGE-CASES.md. When a fix turns one red, change it to `it`.
 */
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { POST as addItem } from "../../app/api/v1/cart/items/route";
import { POST as recordView } from "../../app/api/v1/recently-viewed/route";
import { GET as getShelfRoute } from "../../app/api/v1/shelves/[shelf]/route";
import { POST as signUp } from "../../app/api/v1/signups/route";
import { PUT as saveWish } from "../../app/api/v1/wishlist/[slug]/route";
import { parseProductQuery } from "../../app/_lib/api/productQuery";
import { db } from "../../app/_lib/db/client";
import { createProduct } from "../../app/_lib/db/products";
import { categoryNames, searchProducts } from "../../app/_lib/db/queries";
import { proxy } from "../../proxy";
import { Client, validInput } from "../helpers";

const sessions = () => (db().prepare("SELECT count(*) AS n FROM sessions").get() as { n: number }).n;

describe("abuse", () => {
  it("E13: a new X-Forwarded-For value on each request cannot sign up without limit", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 60; i++) {
      const res = await new Client().call(signUp, {
        method: "POST",
        path: "/signups",
        body: { email: `user${i}@example.com` },
        headers: { "X-Forwarded-For": `203.0.113.${i}` },
      });
      statuses.push(res.status);
    }
    expect(statuses.filter((s) => s === 202)).toHaveLength(50);
    expect(statuses.at(-1)).toBe(429);
  });

  it("E14: adding an unknown product to the cart creates no session", async () => {
    const res = await new Client().call(addItem, { method: "POST", path: "/cart/items", body: { slug: "no-such-product" } });
    expect(res.status).toBe(404);
    expect(sessions()).toBe(0);
  });

  it("E15: saving or viewing an unknown product creates no session", async () => {
    await new Client().call(saveWish, { method: "PUT", path: "/wishlist/nope", params: { slug: "nope" } });
    await new Client().call(recordView, { method: "POST", path: "/recently-viewed", body: { slug: "nope" } });
    expect(sessions()).toBe(0);
  });
});

describe("unusual input", () => {
  for (const shelf of ["toString", "constructor"]) {
    it.fails(`E16: the shelf id ${shelf} answers 404`, async () => {
      const res = await new Client().call(getShelfRoute, { path: `/shelves/${shelf}`, params: { shelf } });
      expect(res.status).toBe(404);
    });
  }

  it.fails("E17: a product URL with a broken percent escape is treated as unknown", () => {
    const res = proxy(new NextRequest("http://localhost/products/%E0%A4%A"));
    expect(res?.headers.get("x-middleware-rewrite")).toContain("/_not-found-product");
  });

  it.fails("E18: search ignores letter case for accented names", () => {
    createProduct(validInput({ name: "Éclair au Chocolat" }));
    const find = (q: string) => searchProducts(parseProductQuery(new URLSearchParams({ q }), categoryNames())).total;
    expect(find("Éclair")).toBe(1);
    expect(find("éclair")).toBe(1);
  });
});

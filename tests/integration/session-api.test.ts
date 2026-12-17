/**
 * Shopper flows through the real Route Handlers: cart, wishlist, recently viewed, account and sign-ups, with the
 * guest-session cookie carried between calls the way a browser would.
 */
import { describe, expect, it } from "vitest";
import * as account from "../../app/api/v1/account/route";
import * as cart from "../../app/api/v1/cart/route";
import * as cartItems from "../../app/api/v1/cart/items/route";
import * as cartItem from "../../app/api/v1/cart/items/[slug]/route";
import * as recent from "../../app/api/v1/recently-viewed/route";
import * as signups from "../../app/api/v1/signups/route";
import * as wishlist from "../../app/api/v1/wishlist/route";
import * as wishlistItem from "../../app/api/v1/wishlist/[slug]/route";
import { getProductDetail } from "../../app/_lib/db/products";
import { Client, SLUG, sleep, unitsLeft } from "../helpers";

const itemPath = (slug: string) => ({ path: `/cart/items/${slug}`, params: { slug } });

describe("cart", () => {
  it("serves an empty cart to a first visit without creating a session", async () => {
    const client = new Client();
    const res = await client.call(cart.GET, { path: "/cart" });
    expect(res.status).toBe(200);
    expect(res.json).toMatchObject({ items: [], itemCount: 0, total: 0 });
    expect(res.setCookie).toBeNull();
  });

  it("adds items, starting a session on the first write, and reads them back", async () => {
    const client = new Client();
    const first = await client.call(cartItems.POST, { method: "POST", path: "/cart/items", body: { slug: SLUG.oranges, quantity: 2 } });
    expect(first.status).toBe(200);
    expect(first.setCookie).toMatch(/^farmart_session=[\w-]+; Path=\/; Max-Age=31536000; HttpOnly; SameSite=Lax$/);
    expect(first.json).toMatchObject({ itemCount: 2, delivery: { fee: 4.99 } });

    const second = await client.call(cartItems.POST, { method: "POST", path: "/cart/items", body: { slug: SLUG.oranges } }); // quantity defaults to 1
    expect(second.setCookie).toBeNull();
    expect(second.json.itemCount).toBe(3);

    const read = await client.call(cart.GET, { path: "/cart" });
    expect(read.json.items).toEqual([expect.objectContaining({ product: expect.objectContaining({ slug: SLUG.oranges }), quantity: 3 })]);
    expect(read.json.total).toBeCloseTo(read.json.subtotal + 4.99, 2);
  });

  it("answers 409 out-of-stock with the units left", async () => {
    const client = new Client();
    const left = unitsLeft(SLUG.beer);
    const res = await client.call(cartItems.POST, { method: "POST", path: "/cart/items", body: { slug: SLUG.beer, quantity: left + 1 } });
    expect(res.status).toBe(409);
    expect(res.headers.get("content-type")).toBe("application/problem+json");
    expect(res.json).toMatchObject({ code: "out-of-stock", title: `Only ${left} left`, detail: `${getProductDetail(SLUG.beer)!.name} has ${left} units left.` });
  });

  it.each([
    [{ slug: "dragon-fruit" }, 404, "not-found"],
    [{ slug: SLUG.oranges, quantity: 0 }, 422, "validation"],
    [{ slug: SLUG.oranges, quantity: 100 }, 422, "validation"],
    [{}, 422, "validation"],
  ])("rejects %j with %i", async (body, status, code) => {
    const res = await new Client().call(cartItems.POST, { method: "POST", path: "/cart/items", body });
    expect(res.status).toBe(status);
    expect(res.json.code).toBe(code);
  });

  it("rejects a malformed JSON body with 400", async () => {
    const res = await new Client().call(cartItems.POST, { method: "POST", path: "/cart/items", rawBody: "{oops" });
    expect(res).toMatchObject({ status: 400, json: { code: "bad-request" } });
  });

  it("changes and removes a line, and 404s for lines not in the cart", async () => {
    const client = new Client();
    await client.call(cartItems.POST, { method: "POST", path: "/cart/items", body: { slug: SLUG.oranges } });

    const patched = await client.call(cartItem.PATCH, { method: "PATCH", ...itemPath(SLUG.oranges), body: { quantity: 5 } });
    expect(patched).toMatchObject({ status: 200, json: { itemCount: 5 } });
    expect((await client.call(cartItem.PATCH, { method: "PATCH", ...itemPath(SLUG.oranges), body: { quantity: 1000 } })).status).toBe(422);
    const tooMany = await client.call(cartItem.PATCH, { method: "PATCH", ...itemPath(SLUG.oranges), body: { quantity: unitsLeft(SLUG.oranges) + 1 } });
    expect(tooMany.json.code).toBe("out-of-stock");

    const missing = await client.call(cartItem.PATCH, { method: "PATCH", ...itemPath(SLUG.milk), body: { quantity: 1 } });
    expect(missing).toMatchObject({ status: 404, json: { title: "Not in cart" } });

    const removed = await client.call(cartItem.DELETE, { method: "DELETE", ...itemPath(SLUG.oranges) });
    expect(removed).toMatchObject({ status: 200, json: { itemCount: 0 } });
    expect((await client.call(cartItem.DELETE, { method: "DELETE", ...itemPath(SLUG.oranges) })).status).toBe(404);
  });

  it("can't change another browser's cart", async () => {
    const alice = new Client();
    await alice.call(cartItems.POST, { method: "POST", path: "/cart/items", body: { slug: SLUG.oranges } });
    const mallory = new Client();
    expect((await mallory.call(cartItem.DELETE, { method: "DELETE", ...itemPath(SLUG.oranges) })).status).toBe(404);
    expect((await alice.call(cart.GET, { path: "/cart" })).json.itemCount).toBe(1);
  });
});

describe("wishlist", () => {
  const item = (slug: string) => ({ path: `/wishlist/${slug}`, params: { slug } });

  it("saves idempotently, lists newest first and removes idempotently", async () => {
    const client = new Client();
    const saved = await client.call(wishlistItem.PUT, { method: "PUT", ...item(SLUG.cookies) });
    expect(saved).toMatchObject({ status: 200, json: { count: 1 } });
    expect(saved.setCookie).toContain("farmart_session=");
    expect((await client.call(wishlistItem.PUT, { method: "PUT", ...item(SLUG.cookies) })).json.count).toBe(1);
    await sleep(3);
    await client.call(wishlistItem.PUT, { method: "PUT", ...item(SLUG.jam) });

    const list = await client.call(wishlist.GET, { path: "/wishlist" });
    expect(list.json.items.map((p: { slug: string }) => p.slug)).toEqual([SLUG.jam, SLUG.cookies]);

    expect((await client.call(wishlistItem.DELETE, { method: "DELETE", ...item(SLUG.cookies) })).json.count).toBe(1);
    expect((await client.call(wishlistItem.DELETE, { method: "DELETE", ...item(SLUG.cookies) })).status).toBe(200);
  });

  it("404s for an unknown product, and DELETE without a session is an empty 200", async () => {
    const client = new Client();
    expect((await client.call(wishlistItem.PUT, { method: "PUT", ...item("nope") })).json.code).toBe("not-found");
    const res = await new Client().call(wishlistItem.DELETE, { method: "DELETE", ...item(SLUG.jam) });
    expect(res).toMatchObject({ status: 200, json: { items: [], count: 0 }, setCookie: null });
  });

  it("is private to each browser", async () => {
    const alice = new Client();
    await alice.call(wishlistItem.PUT, { method: "PUT", ...item(SLUG.jam) });
    expect((await new Client().call(wishlist.GET, { path: "/wishlist" })).json.count).toBe(0);
  });
});

describe("recently viewed", () => {
  it("records views with 204 and lists them newest first", async () => {
    const client = new Client();
    const res = await client.call(recent.POST, { method: "POST", path: "/recently-viewed", body: { slug: SLUG.cookies } });
    expect(res.status).toBe(204);
    expect(res.json).toBeUndefined();
    await sleep(3);
    await client.call(recent.POST, { method: "POST", path: "/recently-viewed", body: { slug: SLUG.milk } });
    await sleep(3);
    await client.call(recent.POST, { method: "POST", path: "/recently-viewed", body: { slug: SLUG.cookies } });

    const list = await client.call(recent.GET, { path: "/recently-viewed" });
    expect(list.json.items.map((p: { slug: string }) => p.slug)).toEqual([SLUG.cookies, SLUG.milk]);
  });

  it("404s for an unknown product and 422s without a slug", async () => {
    const client = new Client();
    expect((await client.call(recent.POST, { method: "POST", path: "/recently-viewed", body: { slug: "nope" } })).status).toBe(404);
    expect((await client.call(recent.POST, { method: "POST", path: "/recently-viewed", body: {} })).json.errors).toEqual({ slug: "Required." });
  });
});

describe("account", () => {
  it("is always 401 until sign-in exists", async () => {
    const res = await new Client().call(account.GET, { path: "/account" });
    expect(res.status).toBe(401);
    expect(res.headers.get("www-authenticate")).toBe('Cookie realm="farmart"');
    expect(res.json.code).toBe("unauthorized");
  });
});

describe("sign-ups", () => {
  const signUp = (client: Client, email: unknown, ip = "203.0.113.1") =>
    client.call(signups.POST, { method: "POST", path: "/signups", body: { email }, headers: { "X-Forwarded-For": ip } });

  it("accepts an address with 202 and an honest message", async () => {
    const res = await signUp(new Client(), "  shopper@example.com ");
    expect(res.status).toBe(202);
    expect(res.json.message).toContain("doesn't send email");
  });

  it.each(["nope", "a@b", "", 42, `${"x".repeat(250)}@example.com`])("rejects %j with a 422 on email", async (email) => {
    const res = await signUp(new Client(), email);
    expect(res.status).toBe(422);
    expect(res.json.errors).toEqual({ email: "Enter a valid email address." });
  });

  it("rate-limits each client to 5 per 10 minutes, with Retry-After", async () => {
    const client = new Client();
    for (let i = 0; i < 5; i++) expect((await signUp(client, `a${i}@example.com`)).status).toBe(202);
    const limited = await signUp(client, "z@example.com");
    expect(limited.status).toBe(429);
    expect(limited.json.code).toBe("rate-limited");
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await signUp(client, "z@example.com", "198.51.100.9")).status).toBe(202); // another client
  });
});

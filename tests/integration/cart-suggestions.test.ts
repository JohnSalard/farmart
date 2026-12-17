/**
 * `GET /api/v1/cart/suggestions`: the products offered to a cart that is short of free delivery. Expected lists are
 * worked out from the database, so catalog prices can change.
 */
import { describe, expect, it } from "vitest";
import * as cartItems from "../../app/api/v1/cart/items/route";
import { GET } from "../../app/api/v1/cart/suggestions/route";
import { CART_SUGGESTIONS_MAX, type CartDto, type ProductCollectionDto } from "../../app/_lib/api/types";
import { db } from "../../app/_lib/db/client";
import { Client, SLUG } from "../helpers";

type Row = { slug: string; price_cents: number };

const add = (client: Client, slug: string, quantity = 1) =>
  client.call(cartItems.POST, { method: "POST", path: "/cart/items", body: { slug, quantity } });
const suggest = async (client: Client): Promise<ProductCollectionDto> => (await client.call(GET, { path: "/cart/suggestions" })).json;

/** The rule, restated over plain rows: reaching products first (cheapest first), then the closest to the gap. */
function expected(gapCents: number, inCart: string[]) {
  const rows = db()
    .prepare("SELECT slug, price_cents FROM products WHERE stock_total IS NULL OR stock_total > COALESCE(stock_sold, 0) ORDER BY position")
    .all() as Row[];
  const open = rows.filter((r) => !inCart.includes(r.slug));
  const reaching = open.filter((r) => r.price_cents >= gapCents).sort((a, b) => a.price_cents - b.price_cents);
  const short = open.filter((r) => r.price_cents < gapCents).sort((a, b) => b.price_cents - a.price_cents);
  return [...reaching, ...short].slice(0, CART_SUGGESTIONS_MAX).map((r) => r.slug);
}

describe("cart suggestions", () => {
  it("offers nothing to an empty cart and creates no session", async () => {
    const client = new Client();
    expect(await suggest(client)).toEqual({ items: [], count: 0 });
    expect(db().prepare("SELECT count(*) AS n FROM sessions").get()).toEqual({ n: 0 });
  });

  it("lists what gets to free delivery first, without what is already in the cart", async () => {
    const client = new Client();
    const cart = (await add(client, SLUG.oranges)).json as CartDto;
    const list = await suggest(client);
    const slugs = list.items.map((p) => p.slug);
    expect(slugs).toEqual(expected(Math.round(cart.delivery.remainingForFree * 100), [SLUG.oranges]));
    expect(slugs).not.toContain(SLUG.oranges);
    expect(list.count).toBe(CART_SUGGESTIONS_MAX);
  });

  it("puts the cheapest product that closes a small gap first", async () => {
    db().prepare("UPDATE store_settings SET value = '14' WHERE key = 'freeDeliveryThreshold'").run();
    const client = new Client();
    const cart = (await add(client, SLUG.oranges)).json as CartDto;
    const gap = cart.delivery.remainingForFree;
    expect(gap).toBeGreaterThan(0);
    const first = (await suggest(client)).items[0];
    expect(first.price).toBeGreaterThanOrEqual(gap);
    expect(first.slug).toBe(expected(Math.round(gap * 100), [SLUG.oranges])[0]);
  });

  it("leaves out sold-out products", async () => {
    const client = new Client();
    await add(client, SLUG.oranges);
    const [gone] = (await suggest(client)).items;
    db().prepare("UPDATE products SET stock_total = 5, stock_sold = 5 WHERE slug = ?").run(gone.slug);
    expect((await suggest(client)).items.map((p) => p.slug)).not.toContain(gone.slug);
  });

  it("offers nothing once delivery is free", async () => {
    db().prepare("UPDATE store_settings SET value = '1' WHERE key = 'freeDeliveryThreshold'").run();
    const client = new Client();
    expect((await add(client, SLUG.oranges)).json.delivery.remainingForFree).toBe(0);
    expect(await suggest(client)).toEqual({ items: [], count: 0 });
  });
});

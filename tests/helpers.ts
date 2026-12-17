import { NextRequest } from "next/server";
import type { ProductInputDto } from "../app/_lib/api/types";
import { loadSeed } from "../seed/seed";
import { getProductDetail } from "../app/_lib/db/products";

/** Seeded products the tests rely on (from seed/catalog.json). */
export const SLUG = {
  oranges: "blood-oranges-1kg-net", // $12.35, stock tracked
  beer: "ice-beer-s-beer-350ml-x-24-pieces", // only 10 units left
  milk: "whole-milk-carton-1l",
  cookies: "clotted-cookies",
  jam: "organic-strawberry-jam",
} as const;

/** Units left for a seeded product, read from the database rather than hard-coded. */
export function unitsLeft(slug: string) {
  const left = getProductDetail(slug)?.stock?.left;
  if (left === undefined) throw new Error(`${slug} has no tracked stock`);
  return left;
}

export const validInput = (over: Partial<ProductInputDto> = {}): ProductInputDto => ({
  name: "Honeycrisp Apples",
  brand: "Sunny Grove",
  category: "Fruits & Vegetables",
  price: 4.5,
  oldPrice: 5.5,
  unit: "1kg",
  stock: 60,
  emoji: "🍎",
  tile: "bg-red-50",
  description: "Crisp, sweet apples picked this week.",
  ...over,
});

type Handler = (req: NextRequest, ctx: { params: Promise<Record<string, string>> }) => Promise<Response>;

export type Call = {
  method?: string;
  path: string;
  body?: unknown;
  /** Sent as-is, for malformed-JSON tests. */
  rawBody?: string;
  headers?: Record<string, string>;
  params?: Record<string, string>;
};

/**
 * A browser stand-in: calls a Route Handler in-process and, like a browser, keeps the `farmart_session` cookie
 * that a response sets and sends it with later calls.
 */
export class Client {
  cookie: string | null = null;

  async call(handler: unknown, { method = "GET", path, body, rawBody, headers = {}, params = {} }: Call) {
    const req = new NextRequest(`http://localhost/api/v1${path}`, {
      method,
      headers: {
        ...(body !== undefined || rawBody !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(this.cookie ? { Cookie: this.cookie } : {}),
        ...headers,
      },
      body: rawBody ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
    const res = await (handler as Handler)(req, { params: Promise.resolve(params) });
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) this.cookie = setCookie.split(";")[0];
    const text = await res.text();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- response bodies are asserted field by field
    const json: any = text ? JSON.parse(text) : undefined;
    return { status: res.status, headers: res.headers, json, setCookie };
  }
}

/** The starter data every test database is seeded with. */
export const seed = loadSeed();

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

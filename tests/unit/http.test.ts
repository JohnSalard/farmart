import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { api, ApiError, clientKey, rateLimit, Reply, requireAdmin, SESSION_COOKIE } from "../../app/_lib/api/http";
import { Client } from "../helpers";

const req = (headers: Record<string, string> = {}) => new NextRequest("http://localhost/api/v1/x", { headers });

function thrown(fn: () => unknown): ApiError {
  try {
    fn();
  } catch (err) {
    if (err instanceof ApiError) return err;
    throw err;
  }
  throw new Error("expected an ApiError");
}

describe("api() wrapper", () => {
  it("returns plain data as 200 JSON with a request id and no-store", async () => {
    const { status, headers, json, setCookie } = await new Client().call(
      api(() => ({ hello: "world" })),
      { path: "/x" },
    );
    expect(status).toBe(200);
    expect(json).toEqual({ hello: "world" });
    expect(headers.get("x-request-id")).toMatch(/^req_[0-9a-f]{20}$/);
    expect(headers.get("cache-control")).toBe("no-store");
    expect(setCookie).toBeNull();
  });

  it("sends a Reply's status, body and headers, and no body for 204", async () => {
    const client = new Client();
    const created = await client.call(api(() => new Reply(201, { id: 1 }, { Location: "/x/1" })), { path: "/x" });
    expect(created).toMatchObject({ status: 201, json: { id: 1 } });
    expect(created.headers.get("location")).toBe("/x/1");
    const empty = await client.call(api(() => new Reply(204)), { path: "/x" });
    expect(empty.status).toBe(204);
    expect(empty.json).toBeUndefined();
  });

  it("turns an ApiError into an RFC 9457 problem", async () => {
    const handler = api(() => {
      throw new ApiError("out-of-stock", "Milk has 2 units left.", { title: "Only 2 left" }, { "Retry-After": "5" });
    });
    const { status, headers, json } = await new Client().call(handler, { path: "/cart/items" });
    expect(status).toBe(409);
    expect(headers.get("content-type")).toBe("application/problem+json");
    expect(headers.get("retry-after")).toBe("5");
    expect(headers.get("cache-control")).toBe("no-store");
    expect(json).toEqual({
      type: "https://farmart.example/problems/out-of-stock",
      code: "out-of-stock",
      title: "Only 2 left",
      status: 409,
      detail: "Milk has 2 units left.",
      instance: "/api/v1/cart/items",
      requestId: headers.get("x-request-id"),
    });
  });

  it("logs any other error and answers 500 internal without leaking it", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { status, json } = await new Client().call(
      api(() => {
        throw new Error("disk on fire");
      }),
      { path: "/x" },
    );
    expect(status).toBe(500);
    expect(json).toMatchObject({ code: "internal", status: 500 });
    expect(JSON.stringify(json)).not.toContain("disk on fire");
    expect(log).toHaveBeenCalledOnce();
  });

  it("rejects a body that isn't a JSON object with 400", async () => {
    const handler = api(async (_req, { body }) => body());
    for (const rawBody of ["{not json", "[1,2]", "null"]) {
      const { status, json } = await new Client().call(handler, { method: "POST", path: "/x", rawBody });
      expect(status).toBe(400);
      expect(json.detail).toBe("The request body must be a JSON object.");
    }
  });

  it("creates a session only on ensureSession(), sets an HttpOnly cookie, and reuses it", async () => {
    const seen: (string | null)[] = [];
    const read = api((_req, a) => {
      seen.push(a.sessionId);
      return {};
    });
    const write = api((_req, a) => ({ id: a.ensureSession() }));
    const client = new Client();

    await client.call(read, { path: "/x" });
    const first = await client.call(write, { method: "POST", path: "/x" });
    expect(first.setCookie).toMatch(new RegExp(`^${SESSION_COOKIE}=[\\w-]{32}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax$`));
    const again = await client.call(write, { method: "POST", path: "/x" });
    expect(again.setCookie).toBeNull();
    expect(again.json.id).toBe(first.json.id);
    await client.call(read, { path: "/x" });
    expect(seen).toEqual([null, first.json.id]);
  });

  it("ignores a cookie for a session that doesn't exist", async () => {
    const client = new Client();
    client.cookie = `${SESSION_COOKIE}=forged`;
    const { json, setCookie } = await client.call(
      api((_req, a) => ({ before: a.sessionId, id: a.ensureSession() })),
      { method: "POST", path: "/x" },
    );
    expect(json.before).toBeNull();
    expect(json.id).not.toBe("forged");
    expect(setCookie).toContain(json.id);
  });
});

describe("requireAdmin", () => {
  it("is closed when FARMART_ADMIN_TOKEN is unset", () => {
    const err = thrown(() => requireAdmin(req({ Authorization: "Bearer anything" })));
    expect(err.code).toBe("unauthorized");
    expect(err.detail).toContain("FARMART_ADMIN_TOKEN");
    expect(err.headers["WWW-Authenticate"]).toBe('Bearer realm="farmart"');
  });

  it("accepts only the exact bearer token", () => {
    process.env.FARMART_ADMIN_TOKEN = "s3cret";
    expect(() => requireAdmin(req({ Authorization: "Bearer s3cret" }))).not.toThrow();
    expect(() => requireAdmin(req({ Authorization: "bearer s3cret" }))).not.toThrow();
    for (const auth of ["Bearer s3cre", "Bearer s3cret!", "s3cret", "Basic s3cret"]) {
      expect(thrown(() => requireAdmin(req({ Authorization: auth }))).detail).toBe("Missing or invalid admin token.");
    }
    expect(thrown(() => requireAdmin(req())).code).toBe("unauthorized");
  });
});

describe("rateLimit", () => {
  it("allows `limit` hits per window, then 429 with Retry-After, then recovers", () => {
    vi.useFakeTimers({ now: 0 });
    try {
      for (let i = 0; i < 3; i++) rateLimit("k", 3, 60_000);
      vi.setSystemTime(20_000);
      const err = thrown(() => rateLimit("k", 3, 60_000));
      expect(err.code).toBe("rate-limited");
      expect(err.headers["Retry-After"]).toBe("40");
      expect(() => rateLimit("other", 3, 60_000)).not.toThrow(); // keys are independent
      vi.setSystemTime(60_001);
      expect(() => rateLimit("k", 3, 60_000)).not.toThrow();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("clientKey", () => {
  it("uses the last X-Forwarded-For hop, then X-Real-IP, then 'local'", () => {
    expect(clientKey(req({ "X-Forwarded-For": "1.1.1.1, 203.0.113.7" }))).toBe("203.0.113.7");
    expect(clientKey(req({ "X-Real-IP": "198.51.100.2" }))).toBe("198.51.100.2");
    expect(clientKey(req())).toBe("local");
  });
});

describe("request body", () => {
  const post = (body: string) => api(async (_r, h) => h.body())(new NextRequest("http://localhost/api/v1/x", { method: "POST", body }), {});

  it("rejects a body over 16 KB with 400", async () => {
    expect((await post(JSON.stringify({ a: "x".repeat(1000) }))).status).toBe(200);
    const res = await post(JSON.stringify({ a: "x".repeat(20_000) }));
    expect(res.status).toBe(400);
    expect((await res.json()).detail).toBe("The request body is too large.");
  });
});

describe("new sessions", () => {
  const start = api((_r, h) => h.ensureSession());
  const call = (ip: string) => start(req({ "X-Forwarded-For": ip }), {});

  it("limits how many one client can start", async () => {
    for (let i = 0; i < 60; i++) expect((await call("203.0.113.7")).status).toBe(200);
    const res = await call("203.0.113.7");
    expect(res.status).toBe(429);
    expect(res.headers.has("Set-Cookie")).toBe(false);
    expect((await call("198.51.100.2")).status).toBe(200);
  });
});

describe("new-session quota", () => {
  const start = api((r, h) => {
    h.ensureSession();
    if (r.nextUrl.searchParams.has("fail")) throw new ApiError("not-found");
    return {};
  });
  const call = (ip: string, query = "") => start(new NextRequest(`http://localhost/api/v1/x${query}`, { headers: { "X-Forwarded-For": ip } }), {});

  it("is not used up by requests that fail, per client or in total", async () => {
    for (let ip = 1; ip <= 17; ip++) {
      for (let i = 0; i < 60; i++) expect((await call(`198.51.100.${ip}`, "?fail")).status).toBe(404);
    }
    expect((await call("203.0.113.99")).status).toBe(200);
    expect((await call("198.51.100.1")).status).toBe(200);
  });
});

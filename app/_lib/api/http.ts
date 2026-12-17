import { randomUUID, timingSafeEqual } from "node:crypto";
import { connection, type NextRequest } from "next/server";
import { createSession, deleteSession, sessionExists } from "../db/session";
import { PROBLEM_BASE, problemCodes, type ProblemCode } from "./problems";
import type { ProblemDto } from "./types";

/** Thrown inside a handler to answer with a `Problem` (RFC 9457) instead of data. */
export class ApiError extends Error {
  constructor(
    readonly code: ProblemCode,
    readonly detail?: string,
    readonly extra: Partial<Pick<ProblemDto, "title" | "errors">> = {},
    readonly headers: Record<string, string> = {},
  ) {
    super(detail ?? problemCodes[code].title);
  }
}

/** A non-200 success. Handlers return plain data for `200`, or one of these. */
export class Reply {
  constructor(
    readonly status: number,
    readonly body?: unknown,
    readonly headers: Record<string, string> = {},
  ) {}
}

export const SESSION_COOKIE = "farmart_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 365;
/** Far above any real request here; a Route Handler has no limit of its own. */
const BODY_MAX_BYTES = 16 * 1024;

/** The body as text, read in chunks so an oversized one is dropped instead of buffered. */
async function readBody(req: NextRequest) {
  const reader = req.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > BODY_MAX_BYTES) {
      await reader.cancel();
      throw new ApiError("bad-request", "The request body is too large.");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

const newRequestId = () => `req_${randomUUID().replaceAll("-", "").slice(0, 20)}`;

/** What a handler gets besides the request: the guest session and a JSON body reader. */
export type Api = {
  /** The caller's session id, or `null` on a first visit. Reads treat `null` as an empty cart/wishlist/history. */
  sessionId: string | null;
  /** The session id, creating the session (and setting its cookie on the response) if there is none yet. */
  ensureSession: () => string;
  /** The parsed JSON body. Throws `400 bad-request` when it isn't valid JSON, isn't an object or is over 16 KB. */
  body: () => Promise<Record<string, unknown>>;
};

function problemResponse(err: ApiError, requestId: string, instance: string) {
  const { status, title } = problemCodes[err.code];
  const body: ProblemDto = {
    type: PROBLEM_BASE + err.code,
    code: err.code,
    title,
    status,
    requestId,
    instance,
    ...(err.detail ? { detail: err.detail } : {}),
    ...err.extra,
  };
  return Response.json(body, { status, headers: { "Content-Type": "application/problem+json", "X-Request-Id": requestId, ...err.headers } });
}

/**
 * Wraps a Route Handler (any method). It:
 * - runs at request time (`connection()`): the SQLite driver is synchronous, so Next.js would otherwise prerender
 *   a build-time snapshot of `GET` handlers;
 * - resolves the guest session from the `farmart_session` cookie and sets the cookie when the handler creates one;
 * - returns plain data as `200` JSON (or a `Reply`), turns `ApiError` into a problem response, and logs anything
 *   else as `500 internal`. Every response carries `X-Request-Id` and `Cache-Control: no-store`.
 */
export function api<Ctx>(handler: (req: NextRequest, api: Api, ctx: Ctx) => unknown | Promise<unknown>) {
  return async (req: NextRequest, ctx: Ctx) => {
    await connection();
    const requestId = newRequestId();
    const instance = req.nextUrl.pathname;
    const cookie = req.cookies.get(SESSION_COOKIE)?.value;
    let sessionId: string | null = sessionExists(cookie) ? cookie : null;
    let newSession = false;
    const refunds: (() => void)[] = [];

    const helpers: Api = {
      get sessionId() {
        return sessionId;
      },
      ensureSession() {
        if (!sessionId) {
          // Each new session is a row that stays. Per client first, then a total that forged addresses can't pass.
          // A request that fails keeps no session, so it gets its hits back.
          refunds.push(rateLimit(`session:${clientKey(req)}`, 60, 10 * 60_000));
          refunds.push(rateLimit("session", 1000, 10 * 60_000));
          sessionId = createSession();
          newSession = true;
        }
        return sessionId;
      },
      async body() {
        const text = await readBody(req);
        let parsed: unknown;
        try {
          parsed = JSON.parse(text);
        } catch {
          parsed = undefined;
        }
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new ApiError("bad-request", "The request body must be a JSON object.");
        return parsed as Record<string, unknown>;
      },
    };

    const headers = (): Record<string, string> => ({
      "X-Request-Id": requestId,
      "Cache-Control": "no-store",
      ...(newSession
        ? {
            "Set-Cookie": `${SESSION_COOKIE}=${sessionId}; Path=/; Max-Age=${SESSION_MAX_AGE}; HttpOnly; SameSite=Lax${req.nextUrl.protocol === "https:" ? "; Secure" : ""}`,
          }
        : {}),
    });

    try {
      const result = await handler(req, helpers, ctx);
      if (result instanceof Reply) {
        const h = { ...headers(), ...result.headers };
        return result.body === undefined ? new Response(null, { status: result.status, headers: h }) : Response.json(result.body, { status: result.status, headers: h });
      }
      return Response.json(result, { headers: headers() });
    } catch (err) {
      // A request that failed leaves no session behind.
      for (const refund of refunds) refund();
      if (newSession) {
        deleteSession(sessionId!);
        sessionId = null;
        newSession = false;
      }
      if (err instanceof ApiError) {
        const res = problemResponse(err, requestId, instance);
        for (const [k, v] of Object.entries(headers())) if (!res.headers.has(k)) res.headers.set(k, v);
        return res;
      }
      console.error(`[api] ${requestId} ${req.method} ${req.nextUrl.pathname}${req.nextUrl.search}`, err);
      return problemResponse(new ApiError("internal"), requestId, instance);
    }
  };
}

/**
 * `adminBearer`: `Authorization: Bearer <FARMART_ADMIN_TOKEN>`. With no token configured on the server, the
 * admin HTTP API is closed (401) rather than open. The storefront's own form saves through the `saveProduct`
 * Server Action instead, so it never needs the token in the browser.
 */
export function requireAdmin(req: NextRequest) {
  const expected = process.env.FARMART_ADMIN_TOKEN;
  const challenge = { "WWW-Authenticate": 'Bearer realm="farmart"' };
  if (!expected) throw new ApiError("unauthorized", "The admin API is disabled: set FARMART_ADMIN_TOKEN on the server to enable it.", {}, challenge);
  const given = req.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1] ?? "";
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new ApiError("unauthorized", "Missing or invalid admin token.", {}, challenge);
}

const globalForLimits = globalThis as typeof globalThis & { farmartRateLimits?: Map<string, number[]> };

const RATE_KEYS_MAX = 10_000;

/**
 * A small in-memory sliding-window limiter (per server process). Throws `429 rate-limited` with `Retry-After`.
 * The key should combine the operation and the client (session or IP). Returns a function that takes this hit
 * back, for a limit that should only count what succeeded.
 */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const buckets = (globalForLimits.farmartRateLimits ??= new Map<string, number[]>());
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  // Keys can come from request headers, so the map is capped. Re-inserting keeps the keys in use at the back.
  buckets.delete(key);
  if (buckets.size >= RATE_KEYS_MAX) buckets.delete(buckets.keys().next().value!);
  if (hits.length >= limit) {
    const retry = Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000));
    buckets.set(key, hits);
    throw new ApiError("rate-limited", `Try again in ${retry} seconds.`, {}, { "Retry-After": String(retry) });
  }
  hits.push(now);
  buckets.set(key, hits);
  return () => {
    // Looked up again: later calls replace the array.
    const current = buckets.get(key);
    const i = current?.lastIndexOf(now) ?? -1;
    if (i !== -1) current!.splice(i, 1);
  };
}

/**
 * The caller's address for rate limiting: the last `X-Forwarded-For` hop (the one a proxy in front of the app
 * appends; earlier hops are whatever the client sent), or "local". With no proxy the header can still be forged,
 * so anything that must hold needs a second limit under a key the client can't choose.
 */
export function clientKey(req: NextRequest) {
  return req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || req.headers.get("x-real-ip") || "local";
}

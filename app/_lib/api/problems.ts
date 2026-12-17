/**
 * The API's error catalog: every error body is RFC 9457 problem details plus a stable `code`
 * (clients branch on `code`, never on `title`), and `type` is `PROBLEM_BASE + code`.
 * Used by both the OpenAPI spec (`app/docs/openapi.ts`) and the route handlers (`./http.ts`).
 */
export const PROBLEM_BASE = "https://farmart.example/problems/";

export const problemCodes = {
  "bad-request": { status: 400, title: "Malformed request", when: "Body isn't valid JSON, or a query parameter has the wrong type or an unknown value." },
  unauthorized: { status: 401, title: "Authentication required", when: "No admin token / not signed in, or the token is invalid or expired." },
  forbidden: { status: 403, title: "Not allowed", when: "Signed in, but the token lacks the staff role." },
  "not-found": { status: 404, title: "Not found", when: "Unknown product slug, shelf, or a product that isn't in the cart." },
  "slug-conflict": { status: 409, title: "Name already taken", when: "A product name would slugify to an existing slug or to `new`." },
  "out-of-stock": { status: 409, title: "Not enough stock", when: "Requested quantity is more than the units left." },
  validation: { status: 422, title: "Validation failed", when: "Well-formed request that breaks a field rule. `errors` maps field → message." },
  "rate-limited": { status: 429, title: "Too many requests", when: "Client exceeded the rate limit. Wait for `Retry-After` seconds." },
  internal: { status: 500, title: "Something went wrong", when: "Unexpected server error. Quote `requestId` to support." },
} as const;

export type ProblemCode = keyof typeof problemCodes;

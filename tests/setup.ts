import { afterEach, beforeEach, vi } from "vitest";
import { db } from "../app/_lib/db/client";
import { seedDatabase } from "../seed/seed";

// Never touch the dev server's data/farmart.db: every test gets its own in-memory database.
process.env.FARMART_DB = ":memory:";

type TestGlobals = typeof globalThis & {
  farmartDb?: { close(): void };
  farmartRateLimits?: Map<string, number[]>;
};

/**
 * `connection()` only works inside a Next.js request; outside one there is nothing to wait for. The cache APIs
 * (`"use cache"` helpers, `updateTag`, `revalidateTag`) are spies, so tests can assert what a write invalidated.
 */
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => {},
}));

vi.mock("next/cache", () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  revalidateTag: vi.fn(),
  updateTag: vi.fn(),
}));

beforeEach(() => {
  const g = globalThis as TestGlobals;
  g.farmartDb?.close();
  delete g.farmartDb;
  // The app seeds nothing itself: load the starter catalog from seed/ into a fresh :memory: database.
  seedDatabase(db());
  delete g.farmartRateLimits;
  delete process.env.FARMART_ADMIN_TOKEN;
});

afterEach(() => {
  vi.clearAllMocks();
});

import { defineConfig } from "vitest/config";

/**
 * Backend tests (`npm test`): unit tests for the validators, HTTP helpers and query layer, and integration tests
 * that call the real Route Handlers, Server Action and proxy in-process against a fresh in-memory SQLite database.
 * No server, no build, and the dev server's data/farmart.db is never opened (see tests/setup.ts).
 */
export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    setupFiles: ["tests/setup.ts"],
    restoreMocks: true,
    coverage: {
      provider: "v8",
      include: ["app/_lib/api/**", "app/_lib/db/**", "app/_lib/actions.ts", "app/api/**", "proxy.ts"],
      // Browser-only fetch helpers; exercised by the UI, not by these tests.
      exclude: ["app/_lib/api/client.ts", "app/api/hello/**"],
      reporter: ["text-summary", "text"],
    },
  },
});

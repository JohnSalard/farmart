import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);

/** E2E regression tests (`npm run test:e2e`). The server is a production build on its own database. */
export default defineConfig({
  testDir: "./e2e",
  // Under reports/, which is already gitignored and skipped by ESLint.
  outputDir: "./reports/e2e/results",
  reporter: [["list"], ["html", { outputFolder: "./reports/e2e/html", open: "never" }]],
  // One server and one database for the whole run: tests that write products would race in parallel.
  workers: 1,
  forbidOnly: !!process.env.CI,
  use: {
    ...devices["Desktop Chrome"],
    // The installed Google Chrome, so nothing is downloaded. Set E2E_BUNDLED_CHROMIUM=1 to use Playwright's.
    ...(process.env.E2E_BUNDLED_CHROMIUM ? {} : { channel: "chrome" }),
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "node scripts/e2e-server.mjs",
    url: `http://localhost:${PORT}`,
    timeout: 240_000,
    // Never an already-running server: its database would not be the throwaway one.
    reuseExistingServer: false,
    env: { E2E_PORT: String(PORT) },
  },
});

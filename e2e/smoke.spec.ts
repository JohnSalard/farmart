/** Every route renders without script errors, unknown slugs are real 404s and the security headers are sent. */
import { expect, ORANGES, settle, slugOf, test } from "./fixtures";

const slug = slugOf(ORANGES.name);
const routes = [
  "/",
  "/products",
  `/products/${slug}`,
  `/products/${slug}/edit`,
  "/products/new",
  "/cart",
  "/wishlist",
  "/recently-viewed",
  "/account",
  "/design",
  "/database",
  "/docs",
  "/overview",
];

for (const route of routes) {
  test(`${route} renders`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading").first()).toBeVisible();
    await settle(page);
  });
}

for (const route of ["/products/no-such-product", "/products/no-such-product/edit"]) {
  test(`${route} is a real 404`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await expect(page.getByText("We couldn't find that page")).toBeVisible();
  });
}

test("pages send the security headers", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'self'");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("/overview shows its screens in frames despite the framing headers", async ({ page }) => {
  await page.goto("/overview");
  const frame = page.frameLocator("iframe").first();
  await expect(frame.getByRole("search").first()).toBeAttached();
});

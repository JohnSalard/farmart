import { expect, test as base, type Locator, type Page } from "@playwright/test";
import seed from "../seed/catalog.json";

export { expect, seed };

/** A seed product by name, so prices and names are never typed into a test twice. */
export function product(name: string) {
  const found = seed.products.find((p) => p.name === name);
  if (!found) throw new Error(`No seed product called "${name}"`);
  return found;
}

export const slugOf = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const ORANGES = product("Blood Oranges, 1kg Net");
export const COOKIES = product("Clotted Cookies");

export const test = base.extend<{ pageErrors: string[] }>({
  // Each test is its own visitor, so the per-client rate limits don't add up over the run.
  extraHTTPHeaders: async ({ extraHTTPHeaders }, provide, testInfo) => {
    const id = parseInt(testInfo.testId.slice(-6), 16) + testInfo.retry;
    await provide({ ...extraHTTPHeaders, "X-Forwarded-For": `10.${(id >> 16) & 255}.${(id >> 8) & 255}.${id & 255}` });
  },
  // Every test also fails on a script error in the page, such as a hydration error.
  pageErrors: [
    async ({ page }, provide) => {
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        // "Failed to load resource" is an HTTP status (the 401 of /account, a 404 under test), not a script error.
        if (msg.type() === "error" && !msg.text().startsWith("Failed to load resource")) errors.push(msg.text());
      });
      await provide(errors);
      expect(errors, "errors in the browser console").toEqual([]);
    },
    { auto: true },
  ],
});

/**
 * A product card's "Add To Cart", for one product or any. The product name is `sr-only`, which puts a space before
 * the colon in the accessible name.
 */
export function addButton(scope: Page | Locator, name?: string) {
  const product = name ? `${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$` : "";
  return scope.getByRole("button", { name: new RegExp(`^Add To Cart ?: ${product}`) });
}

/**
 * Waits until no request has started or finished for a second, so late script errors are seen. Playwright's
 * `networkidle` never arrives on /overview, whose screens are lazy iframes.
 */
export async function settle(page: Page) {
  let last = Date.now();
  const bump = () => {
    last = Date.now();
  };
  page.on("request", bump);
  page.on("requestfinished", bump);
  await expect.poll(() => Date.now() - last, { timeout: 25_000 }).toBeGreaterThan(1000);
  page.off("request", bump);
  page.off("requestfinished", bump);
}

/** Puts a product in this visitor's cart through the API, for tests that start at the cart. */
export async function putInCart(page: Page, name: string, quantity = 1) {
  const res = await page.request.post("/api/v1/cart/items", { data: { slug: slugOf(name), quantity } });
  expect(res.ok()).toBeTruthy();
}

/** Fills the add-product form's required fields. Prices stay low so new products never crowd cart suggestions. */
export async function fillProductForm(page: Page, name: string, price = "1.00") {
  const form = page.getByRole("main");
  await form.getByRole("textbox", { name: /^Product name/ }).fill(name);
  await form.getByRole("combobox", { name: /^Brand/ }).fill("Farmart");
  await form.getByRole("combobox", { name: /^Category/ }).selectOption("Pet Foods");
  await form.getByRole("spinbutton", { name: /^Price/ }).fill(price);
}

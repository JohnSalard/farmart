/** One test per bug that was fixed. Ids (U1, U4, E01…) are the ones in docs/EDGE-CASES.md. */
import { addButton, COOKIES, expect, fillProductForm, ORANGES, product, putInCart, seed, slugOf, test } from "./fixtures";

const orangesPage = `/products/${slugOf(ORANGES.name)}`;

test.describe("U1: a dialog left open by a link must not block the next page", () => {
  test("View Cart", async ({ page }) => {
    await page.goto(orangesPage);
    await page.getByRole("button", { name: "Add To Cart", exact: true }).first().click();
    await page.getByRole("dialog").getByRole("link", { name: "View Cart" }).click();
    await expect(page).toHaveURL(/\/cart$/);

    await expect(page.locator("dialog:modal")).toHaveCount(0);
    // A click that a hidden modal dialog would swallow.
    await page.getByRole("button", { name: "Increase quantity" }).click({ timeout: 5000 });
    await expect(page.getByRole("link", { name: /^Cart, 2 items/ })).toBeVisible();

    await page.goBack();
    await expect(page.getByRole("heading", { level: 1, name: ORANGES.name })).toBeVisible();
    await expect(page.locator("dialog:modal")).toHaveCount(0);
  });

  test("View product", async ({ page }) => {
    await page.goto("/products/new");
    await fillProductForm(page, `E2E Dialog ${Date.now()}`);
    await page.getByRole("button", { name: "Create product" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "View product" }).click();

    await expect(page.locator("dialog:modal")).toHaveCount(0);
    await page.getByRole("button", { name: "Increase quantity" }).click({ timeout: 5000 });
  });
});

test.describe("U4: the product form after leaving it", () => {
  test("is empty again after a successful save", async ({ page }) => {
    await page.goto("/products/new");
    await fillProductForm(page, `E2E Stale ${Date.now()}`);
    await page.getByRole("button", { name: "Create product" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "View product" }).click();
    await expect(page).toHaveURL(/\/products\/e2e-stale-/);

    // Back, not `goto`: the form is the same component, kept hidden by `cacheComponents`.
    await page.goBack();
    await expect(page.getByRole("main").getByRole("textbox", { name: /^Product name/ })).toHaveValue("");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("keeps an unsaved draft", async ({ page }) => {
    await page.goto("/products/new");
    const name = page.getByRole("main").getByRole("textbox", { name: /^Product name/ });
    await name.fill("Half typed");
    await page.getByRole("main").getByRole("link", { name: "Cancel" }).click();
    await expect(page).toHaveURL(/\/products$/);

    await page.goBack();
    await expect(name).toHaveValue("Half typed");
  });
});

test.describe("E01–E05: prices and stock the database can't hold are refused in the form", () => {
  const cases: [id: string, price: string, oldPrice: string, stock: string][] = [
    ["E01 huge price", "1e15", "", ""],
    ["E02 huge stock", "5", "", "100000000000000000"],
    ["E03 infinite price", "1e999", "", ""],
    ["E04 price under a cent", "0.001", "", ""],
    ["E05 prices equal once rounded", "1.001", "1.004", ""],
  ];
  for (const [id, price, oldPrice, stock] of cases) {
    test(id, async ({ page }) => {
      await page.goto("/products/new");
      await fillProductForm(page, `E2E ${id}`, price);
      const main = page.getByRole("main");
      await main.getByRole("spinbutton", { name: /^Original price/ }).fill(oldPrice);
      await main.getByRole("spinbutton", { name: /^Stock/ }).fill(stock);
      await page.getByRole("button", { name: "Create product" }).click();

      await expect(main.getByText(/^Please fix \d+ fields? before saving\./)).toBeVisible();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      expect((await page.request.get(`/products/${slugOf(`E2E ${id}`)}`)).status()).toBe(404);
    });
  }
});

test("focus is not lost when an added suggestion leaves the list", async ({ page }) => {
  await putInCart(page, ORANGES.name);
  await page.goto("/cart");

  // Still under the threshold: the list stays, and focus moves to its heading.
  await addButton(page, COOKIES.name).press("Enter");
  await expect(page.getByRole("heading", { name: "Get to free delivery" })).toBeFocused();

  // Over the threshold: the list goes, and focus moves to the order summary.
  await addButton(page).first().press("Enter");
  await expect(page.getByText("You've got free delivery")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Order summary" })).toBeFocused();
});

test("adding from the style guide's suggestions is confirmed", async ({ page }) => {
  await page.goto("/design");
  await addButton(page.getByRole("region", { name: "Get to free delivery" })).first().click();
  await expect(page.getByRole("dialog", { name: "Added to your cart" })).toBeVisible();
});

test.describe("the free-delivery line follows the cart", () => {
  test("shows what is missing until the threshold is reached", async ({ page }) => {
    await putInCart(page, ORANGES.name);
    await page.goto("/cart");
    const summary = page.getByRole("complementary");
    const bar = summary.getByRole("progressbar", { name: "Progress to free delivery" });
    await expect(summary.getByText(/more for free delivery/)).toBeVisible();
    await expect(bar).not.toHaveAttribute("aria-valuenow", "100");

    await addButton(page, product("Ice Beer's Beer 350ml x 24 Pieces").name).click();
    await expect(summary.getByText("You've got free delivery")).toBeVisible();
    await expect(bar).toHaveAttribute("aria-valuenow", "100");
  });
});

for (const width of [390, 320]) {
  test.describe(`cart rows on a ${width}px phone`, () => {
    test.use({ viewport: { width, height: 844 } });

    test("show the whole product name without sideways scrolling", async ({ page }) => {
      const longest = seed.products.reduce((a, b) => (b.name.length > a.name.length ? b : a));
      await putInCart(page, longest.name, 2);
      await page.goto("/cart");

      const name = page.getByRole("listitem").getByRole("link", { name: longest.name, exact: true });
      await expect(name).toBeVisible();
      expect(await name.evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  });
}

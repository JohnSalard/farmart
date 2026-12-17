/** The shopper's main flows: search and filter, cart, wishlist, recently viewed and sign-up. */
import { COOKIES, expect, ORANGES, putInCart, seed, slugOf, test } from "./fixtures";

const orangesPage = `/products/${slugOf(ORANGES.name)}`;

test("searching from the header leads to the product", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search products" }).fill("oranges");
  await page.getByRole("button", { name: "Search", exact: true }).click();

  await expect(page).toHaveURL(/\/products\?.*q=oranges/);
  await expect(page.getByText("1 product found")).toBeVisible();
  await page.getByRole("heading", { name: ORANGES.name }).getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1, name: ORANGES.name })).toBeVisible();
});

test("a category preset filters the list, and removing its chip clears it", async ({ page }) => {
  const meats = seed.products.filter((p) => p.category === "Raw Meats").length;
  await page.goto("/products?category=Raw+Meats");
  await expect(page.getByText(`${meats} products found`)).toBeVisible();

  await page.getByRole("button", { name: "Remove filter Raw Meats" }).click();
  await expect(page.getByRole("button", { name: /^Remove filter/ })).toHaveCount(0);
  await expect(page.getByText(`${meats} products found`)).toBeHidden();
});

test("a product can be added, counted up and removed from the cart", async ({ page }) => {
  await page.goto(orangesPage);
  await page.getByRole("button", { name: "Add To Cart", exact: true }).first().click();
  const dialog = page.getByRole("dialog", { name: "Added to your cart" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Continue shopping" }).click();
  await expect(page.getByRole("link", { name: `Cart, 1 item, $${ORANGES.price.toFixed(2)}` })).toBeVisible();

  await page.goto("/cart");
  const items = page.getByRole("list").filter({ has: page.getByRole("button", { name: `Remove ${ORANGES.name}` }) });
  await items.getByRole("button", { name: "Increase quantity" }).click();
  await expect(page.getByRole("link", { name: `Cart, 2 items, $${(ORANGES.price * 2).toFixed(2)}` })).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: `Remove ${ORANGES.name}` }).click();
  await expect(page.getByText("Your cart is empty")).toBeVisible();
});

test("one visitor's cart is not another's", async ({ page, browser }) => {
  await putInCart(page, ORANGES.name);
  const other = await browser.newContext();
  const otherPage = await other.newPage();
  await otherPage.goto("/cart");
  await expect(otherPage.getByText("Your cart is empty")).toBeVisible();
  await other.close();
});

test("a saved product shows on the wishlist and in the header", async ({ page }) => {
  await page.goto(orangesPage);
  await page.getByRole("button", { name: `Save ${ORANGES.name} to your wishlist` }).click();
  await expect(page.getByRole("button", { name: `Remove ${ORANGES.name} from your wishlist` })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "Wishlist, 1 item" })).toBeVisible();

  await page.goto("/wishlist");
  await expect(page.getByRole("heading", { name: ORANGES.name })).toBeVisible();
});

test("opened products are listed under recently viewed", async ({ page }) => {
  for (const p of [ORANGES, COOKIES]) {
    const recorded = page.waitForResponse((r) => r.url().endsWith("/api/v1/recently-viewed") && r.request().method() === "POST");
    await page.goto(`/products/${slugOf(p.name)}`);
    await recorded;
  }
  await page.goto("/recently-viewed");
  await expect(page.getByRole("main").getByRole("heading", { level: 3 })).toHaveText([COOKIES.name, ORANGES.name]);
});

test("signing up with an email is confirmed in a dialog", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("textbox", { name: "Email address" }).fill("e2e@example.com");
  await page.getByRole("button", { name: "Get my 15% off" }).click();
  await expect(page.getByRole("dialog", { name: "Thanks for signing up" })).toBeVisible();
});

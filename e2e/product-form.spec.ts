/** Adding and editing products, including the pages of a product that didn't exist at build time. */
import { expect, fillProductForm, ORANGES, slugOf, test } from "./fixtures";

const unique = (label: string) => `E2E ${label} ${Date.now()}`;

test("a new product has its own page at once, and survives a reload", async ({ page }) => {
  const name = unique("Created");
  await page.goto("/products/new");
  await fillProductForm(page, name);
  await page.getByRole("button", { name: "Create product" }).click();

  await page.getByRole("dialog", { name: "Product created" }).getByRole("link", { name: "View product" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  // Not in `generateStaticParams`: a data read outside <Suspense> would answer 500 here.
  const response = await page.reload();
  expect(response?.status()).toBe(200);
});

test("an edited price shows on the product page", async ({ page }) => {
  const name = unique("Repriced");
  await page.goto("/products/new");
  await fillProductForm(page, name);
  await page.getByRole("button", { name: "Create product" }).click();
  await expect(page.getByRole("dialog", { name: "Product created" })).toBeVisible();

  await page.goto(`/products/${slugOf(name)}/edit`);
  await page.getByRole("main").getByRole("spinbutton", { name: /^Price/ }).fill("2.50");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("dialog", { name: "Changes saved" }).getByRole("link", { name: "View product" }).click();
  await expect(page.getByRole("main").getByText("$2.50").first()).toBeVisible();
  expect((await page.reload())?.status()).toBe(200);
});

test("renaming moves the product to a new address and retires the old one", async ({ page }) => {
  const before = unique("Before");
  const after = unique("After");
  await page.goto("/products/new");
  await fillProductForm(page, before);
  await page.getByRole("button", { name: "Create product" }).click();
  await expect(page.getByRole("dialog", { name: "Product created" })).toBeVisible();

  await page.goto(`/products/${slugOf(before)}/edit`);
  await page.getByRole("main").getByRole("textbox", { name: /^Product name/ }).fill(after);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(new RegExp(`/products/${slugOf(after)}$`));
  await expect(page.getByRole("heading", { level: 1, name: after })).toBeVisible();
  expect((await page.request.get(`/products/${slugOf(before)}`)).status()).toBe(404);
});

test("a taken name is refused under its field", async ({ page }) => {
  await page.goto("/products/new");
  await fillProductForm(page, ORANGES.name);
  await page.getByRole("button", { name: "Create product" }).click();
  const name = page.getByRole("main").getByRole("textbox", { name: /^Product name/ });
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

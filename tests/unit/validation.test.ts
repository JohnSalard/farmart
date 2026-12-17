import { describe, expect, it } from "vitest";
import { cartError } from "../../app/_lib/api/cartErrors";
import { ApiError } from "../../app/_lib/api/http";
import { validateProductInput } from "../../app/_lib/api/productInput";
import { parseProductQuery } from "../../app/_lib/api/productQuery";
import { PAGE_SIZE_DEFAULT, PAGE_SIZE_MAX, PRODUCT_PRICE_MAX, PRODUCT_STOCK_MAX, productQueryString, QUERY_MAX, type ProductQuery } from "../../app/_lib/api/types";
import { quantity, slug } from "../../app/_lib/api/validate";
import { validInput } from "../helpers";

const categories = ["Fruits & Vegetables", "Milk & Dairy"];

/** Runs `fn` and returns the ApiError it throws. */
function thrown(fn: () => unknown): ApiError {
  try {
    fn();
  } catch (err) {
    if (err instanceof ApiError) return err;
    throw err;
  }
  throw new Error("expected an ApiError");
}

describe("validateProductInput", () => {
  it("accepts a valid body and normalizes it", () => {
    const result = validateProductInput({ ...validInput(), name: "  Honeycrisp Apples ", price: 4.499, description: " Crisp. " }, categories);
    expect(result).toEqual({ ok: true, value: { ...validInput(), price: 4.5, description: "Crisp." } });
  });

  it("accepts the form's string values", () => {
    const result = validateProductInput({ ...validInput(), price: "4.50", oldPrice: "", stock: "", unit: " " });
    expect(result.ok && result.value).toMatchObject({ price: 4.5, oldPrice: null, stock: null, unit: null });
  });

  it("reports every invalid field with the form's messages", () => {
    const result = validateProductInput({ name: "ab", price: 0, oldPrice: 0, stock: 1.5, tile: "bg-pink-900", description: "x".repeat(301) });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors).toEqual({
      name: "Enter a product name of at least 3 characters.",
      brand: "Enter the brand.",
      category: "Choose a category.",
      price: "Enter a price greater than $0.",
      oldPrice: "Original price must be higher than the price.",
      stock: "Stock must be a whole number, 0 or more.",
      emoji: "Choose the product art.",
      tile: "Choose a tile color.",
      description: "Keep it under 300 characters.",
    });
  });

  it("checks the category only against a given list", () => {
    expect(validateProductInput(validInput({ category: "Toys" })).ok).toBe(true);
    const result = validateProductInput(validInput({ category: "Toys" }), categories);
    expect(!result.ok && result.errors).toEqual({ category: "Choose a category from the list." });
  });

  it("accepts the largest price and stock and rejects anything above them", () => {
    const at = { price: PRODUCT_PRICE_MAX - 1, oldPrice: PRODUCT_PRICE_MAX, stock: PRODUCT_STOCK_MAX };
    expect(validateProductInput(validInput(at)).ok).toBe(true);
    const over = validateProductInput(validInput({ price: PRODUCT_PRICE_MAX + 0.01, oldPrice: PRODUCT_PRICE_MAX + 1, stock: PRODUCT_STOCK_MAX + 1 }));
    expect(!over.ok && Object.keys(over.errors).sort()).toEqual(["oldPrice", "price", "stock"]);
  });

  it("rejects an original price that isn't above the price", () => {
    const result = validateProductInput(validInput({ price: 5, oldPrice: 5 }));
    expect(!result.ok && result.errors.oldPrice).toBe("Original price must be higher than the price.");
  });

  it("treats a non-object body as empty", () => {
    const result = validateProductInput(null);
    expect(!result.ok && Object.keys(result.errors)).toContain("name");
  });
});

describe("parseProductQuery", () => {
  const parse = (qs: string) => parseProductQuery(new URLSearchParams(qs), categories);

  it("fills in defaults", () => {
    expect(parse("")).toEqual({
      q: "", categories: [], brands: [], sale: false, minPrice: null, maxPrice: null, minRating: 0,
      sort: "featured", page: 1, pageSize: PAGE_SIZE_DEFAULT,
    });
  });

  it("reads repeated filters and numbers", () => {
    expect(parse("q=%20milk%20&category=Milk+%26+Dairy&brand=A&brand=B&sale=1&minPrice=1.5&maxPrice=9&minRating=4&sort=price-asc&page=2&pageSize=12")).toEqual({
      q: "milk", categories: ["Milk & Dairy"], brands: ["A", "B"], sale: true, minPrice: 1.5, maxPrice: 9, minRating: 4,
      sort: "price-asc", page: 2, pageSize: 12,
    });
  });

  it.each([
    [`q=${"x".repeat(QUERY_MAX + 1)}`, `\`q\` must be at most ${QUERY_MAX} characters.`],
    ["category=Toys", 'Unknown category "Toys". Expected one of: Fruits & Vegetables, Milk & Dairy.'],
    ["sale=yes", "`sale` must be 0 or 1."],
    ["sort=cheapest", "`sort` must be one of"],
    ["minPrice=-1", "`minPrice` must be a number from 0 up."],
    ["minPrice=9&maxPrice=1", "`minPrice` must not be above `maxPrice`."],
    ["minRating=6", "`minRating` must be a number from 0 to 5."],
    ["page=0", "`page` must be a whole number from 1 up."],
    [`pageSize=${PAGE_SIZE_MAX + 1}`, `\`pageSize\` must be a whole number from 1 to ${PAGE_SIZE_MAX}.`],
    ["page=1.5", "`page` must be a whole number"],
  ])("rejects %s with 400", (qs, detail) => {
    const err = thrown(() => parse(qs));
    expect(err.code).toBe("bad-request");
    expect(err.detail).toContain(detail);
  });
});

describe("productQueryString", () => {
  const everything: ProductQuery = {
    q: "oat milk", categories: ["Fruits & Vegetables", "Milk & Dairy"], brands: ["A", "B & C"], sale: true,
    minPrice: 1.5, maxPrice: 9, minRating: 4, sort: "price-asc", page: 2, pageSize: 12,
  };

  it("is empty for no filters", () => {
    expect(productQueryString({})).toBe("");
  });

  it("leaves out every default value", () => {
    expect(
      productQueryString({
        q: "", categories: [], brands: [], sale: false, minPrice: null, maxPrice: null, minRating: 0,
        sort: "featured", page: 1, pageSize: PAGE_SIZE_DEFAULT,
      }),
    ).toBe("");
  });

  it("writes every other value, repeating categories and brands and encoding them", () => {
    expect(productQueryString(everything)).toBe(
      "q=oat+milk&category=Fruits+%26+Vegetables&category=Milk+%26+Dairy&brand=A&brand=B+%26+C" +
        "&sale=1&minPrice=1.5&maxPrice=9&minRating=4&sort=price-asc&page=2&pageSize=12",
    );
  });

  it("keeps a price of 0, which is a filter and not a missing value", () => {
    expect(productQueryString({ minPrice: 0, maxPrice: 0 })).toBe("minPrice=0&maxPrice=0");
  });

  it("round-trips through parseProductQuery", () => {
    expect(parseProductQuery(new URLSearchParams(productQueryString(everything)), categories)).toEqual(everything);
  });
});

describe("quantity / slug", () => {
  it("uses the fallback only when the value is missing", () => {
    expect(quantity(undefined, 1)).toBe(1);
    expect(quantity(99)).toBe(99);
  });

  it.each([0, 100, 1.5, "2", null, undefined])("rejects quantity %s with a 422 on `quantity`", (value) => {
    const err = thrown(() => quantity(value));
    expect(err.code).toBe("validation");
    expect(err.extra.errors).toEqual({ quantity: "Choose a quantity from 1 to 99." });
  });

  it("trims a slug and requires one", () => {
    expect(slug("  milk ")).toBe("milk");
    expect(thrown(() => slug(" ")).extra.errors).toEqual({ slug: "Required." });
    expect(thrown(() => slug(42)).code).toBe("validation");
  });
});

describe("cartError", () => {
  it("maps each failed cart write to a problem", () => {
    expect(cartError({ ok: false, reason: "not-found" }, "x")).toMatchObject({ code: "not-found", detail: "No product has the slug `x`." });
    expect(cartError({ ok: false, reason: "not-in-cart" }, "x")).toMatchObject({ code: "not-found", extra: { title: "Not in cart" } });
    expect(cartError({ ok: false, reason: "out-of-stock", left: 1, name: "Milk" }, "x")).toMatchObject({
      code: "out-of-stock",
      detail: "Milk has 1 unit left.",
      extra: { title: "Only 1 left" },
    });
    expect(cartError({ ok: false, reason: "out-of-stock", left: 0, name: "Milk" }, "x").extra.title).toBe("Sold out");
  });
});

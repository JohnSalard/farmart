"use client";

import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useState, useTransition } from "react";
import { saveProduct } from "../_lib/actions";
import { validateProductInput, type ProductInputErrors } from "../_lib/api/productInput";
import { PRODUCT_DESC_MAX, PRODUCT_TILES, type ProductInputDto } from "../_lib/api/types";
import type { Product } from "../data/catalog";
import Alert from "./Alert";
import { PrimaryButton, primaryButtonClass, secondaryButtonClass } from "./Button";
import Dialog from "./Dialog";
import { AffixInput, Field, FormSection, Select, TextInput, Textarea } from "./Form";
import ProductCard from "./ProductCard";
import TilePicker from "./TilePicker";

const emojis = ["🍊", "🍎", "🥭", "🍓", "🥦", "🥩", "🥓", "🦀", "🍣", "🍞", "🍪", "🧀", "🥛", "🧃", "☕", "🍵", "🍺", "🍷", "🍿", "🐾"];
const tiles = PRODUCT_TILES;

type Values = {
  name: string;
  brand: string;
  category: string;
  price: string;
  oldPrice: string;
  unit: string;
  stock: string;
  emoji: string;
  bg: string;
  description: string;
};
type Errors = Partial<Record<keyof Values, string>>;

const DESC_MAX = PRODUCT_DESC_MAX;

/** The product being edited: its slug, stored fields, and the rating the preview card shows. */
export type EditableProduct = { slug: string; input: ProductInputDto; rating: number; reviews: number; sold?: number };

function fromInput(p?: ProductInputDto): Values {
  return {
    name: p?.name ?? "",
    brand: p?.brand ?? "",
    category: p?.category ?? "",
    price: p ? String(p.price) : "",
    oldPrice: p?.oldPrice ? String(p.oldPrice) : "",
    unit: p?.unit ?? "",
    stock: p?.stock != null ? String(p.stock) : "",
    emoji: p?.emoji ?? emojis[0],
    bg: p?.tile ?? tiles[0],
    description: p?.description ?? "",
  };
}

/** The form's fields as the API body (`tile` is the form's `bg`). */
const toRaw = (v: Values) => ({ ...v, tile: v.bg });

/** API/validator errors use the body's field names; the form calls the tile `bg`. */
function toFormErrors(e: ProductInputErrors): Errors {
  const { tile, ...rest } = e;
  return { ...rest, ...(tile ? { bg: tile } : {}) };
}

/** The same rules the server applies (`validateProductInput`), for instant feedback. */
function validate(v: Values): Errors {
  const result = validateProductInput(toRaw(v));
  return result.ok ? {} : toFormErrors(result.errors);
}

function toProduct(v: Values, base?: EditableProduct): Product {
  const price = Number(v.price) || 0;
  const old = Number(v.oldPrice);
  const discount = old > price && price > 0 ? Math.round((1 - price / old) * 100) : 0;
  return {
    brand: v.brand || "Brand Name",
    name: v.name || "Product name",
    emoji: v.emoji,
    bg: v.bg,
    price,
    oldPrice: discount ? old : undefined,
    sale: discount ? `Save ${discount}%` : undefined,
    rating: base?.rating ?? 0,
    reviews: base?.reviews ?? 0,
    unit: v.unit || undefined,
    stock: v.stock !== "" ? Number(v.stock) : undefined,
    sold: v.stock !== "" ? Math.min(base?.sold ?? 0, Number(v.stock)) : undefined,
    category: v.category || "Uncategorized",
  };
}

/**
 * The add/edit product form. Validates as you type with the server's own rules, then saves through the
 * `saveProduct` Server Action (the same writes as `POST`/`PUT /api/v1/products`). Server-side errors, such as a
 * name that's already taken, come back under their fields.
 */
export default function ProductForm({
  product,
  categories,
  brands,
}: {
  product?: EditableProduct;
  categories: { name: string; icon: string }[];
  brands: string[];
}) {
  const editing = Boolean(product);
  const [values, setValues] = useState<Values>(() => fromInput(product?.input));
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState<{ slug: string; name: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const alertRef = useRef<HTMLDivElement>(null);
  const brandNames = brands;
  /** True from a successful save until the next edit: what's on screen is already stored, not a draft. */
  const savedRef = useRef(false);
  const inputRef = useRef(product?.input);
  useLayoutEffect(() => {
    inputRef.current = product?.input;
  });

  const reset = useCallback((input?: ProductInputDto) => {
    savedRef.current = false;
    setValues(fromInput(input));
    setErrors({});
    setSubmitted(false);
    setSaved(null);
    setFormError(null);
  }, []);

  // Next keeps a left page mounted but hidden (`cacheComponents`), which runs this cleanup. After a save, start
  // fresh: an empty form to add, the stored values to edit. An unsaved draft is kept.
  useLayoutEffect(
    () => () => {
      if (savedRef.current) reset(inputRef.current);
    },
    [reset],
  );

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    savedRef.current = false;
    const next = { ...values, [k]: val };
    setValues(next);
    if (submitted) setErrors(validate(next));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    setSubmitted(true);
    setFormError(null);
    if (Object.keys(errs).length) {
      alertRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    startTransition(async () => {
      try {
        const result = await saveProduct(product?.slug ?? null, toRaw(values));
        if (result.ok) {
          savedRef.current = true;
          setSaved({ slug: result.slug, name: result.name });
        } else {
          setErrors(toFormErrors(result.errors));
          setFormError(result.message ?? null);
          alertRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } catch (err) {
        unstable_rethrow(err); // a rename redirects to the product's new page
        setFormError("The store didn't answer, so nothing was saved. Try again in a moment.");
      }
    });
  };

  const preview = toProduct(values, product);
  const errorCount = Object.keys(errors).length;

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_300px]">
      <div className="flex flex-col gap-6">
        <div ref={alertRef}>
          {formError && (
            <Alert tone="error" title="Couldn't save">
              {formError}
            </Alert>
          )}
          {submitted && errorCount > 0 && (
            <Alert tone="error" title={`Please fix ${errorCount} ${errorCount === 1 ? "field" : "fields"} before saving.`}>
              <ul className="list-inside list-disc">
                {Object.values(errors).map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </Alert>
          )}
        </div>

        <FormSection title="Basic information" description="What shoppers see first on the card and detail page.">
          <Field id="name" label="Product name" required error={errors.name} hint="e.g. Blood Oranges, 1kg Net" className="sm:col-span-2">
            <TextInput id="name" value={values.name} invalid={!!errors.name} onChange={(e) => set("name", e.target.value)} placeholder="Product name" />
          </Field>
          <Field id="brand" label="Brand" required error={errors.brand}>
            <TextInput id="brand" list="brand-list" value={values.brand} invalid={!!errors.brand} onChange={(e) => set("brand", e.target.value)} placeholder="Farmart" />
            <datalist id="brand-list">
              {brandNames.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          </Field>
          <Field id="category" label="Category" required error={errors.category}>
            <Select id="category" value={values.category} invalid={!!errors.category} onChange={(e) => set("category", e.target.value)}>
              <option value="">Choose a category</option>
              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.icon} {c.name}
                </option>
              ))}
            </Select>
          </Field>
        </FormSection>

        <FormSection title="Pricing & stock" description="Set an original price to show a sale pill automatically.">
          <Field id="price" label="Price" required error={errors.price}>
            <AffixInput id="price" prefix="$" type="number" inputMode="decimal" min={0} step="0.01" value={values.price} invalid={!!errors.price} onChange={(e) => set("price", e.target.value)} placeholder="0.00" />
          </Field>
          <Field id="oldPrice" label="Original price" error={errors.oldPrice} hint={preview.sale ? `Shows “${preview.sale}”` : "Optional. Leave empty if not on sale."}>
            <AffixInput id="oldPrice" prefix="$" type="number" inputMode="decimal" min={0} step="0.01" value={values.oldPrice} invalid={!!errors.oldPrice} onChange={(e) => set("oldPrice", e.target.value)} placeholder="0.00" />
          </Field>
          <Field id="unit" label="Pack size" hint="e.g. 500g, 1kg, 24 pieces / box">
            <TextInput id="unit" value={values.unit} onChange={(e) => set("unit", e.target.value)} placeholder="500g" />
          </Field>
          <Field id="stock" label="Stock" error={errors.stock} hint="Optional. Shows a stock bar on the card.">
            <TextInput id="stock" type="number" inputMode="numeric" min={0} step={1} value={values.stock} invalid={!!errors.stock} onChange={(e) => set("stock", e.target.value)} placeholder="0" />
          </Field>
        </FormSection>

        <FormSection title="Appearance" description="Emoji art on a pastel tile stands in for photography.">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <p id="emoji-label" className="text-xs font-semibold text-zinc-900">Product art</p>
            <TilePicker id="emoji-picker" label="Product art" value={values.emoji} onChange={(v) => set("emoji", v)} options={emojis.map((e) => ({ value: e, label: e, content: e, className: values.bg }))} />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <p className="text-xs font-semibold text-zinc-900">Tile color</p>
            <TilePicker id="tile-picker" label="Tile color" value={values.bg} onChange={(v) => set("bg", v)} options={tiles.map((t) => ({ value: t, label: t.replace("bg-", ""), className: t }))} />
          </div>
        </FormSection>

        <FormSection title="Description">
          <Field id="description" label="Description" error={errors.description} hint={`${values.description.length}/${DESC_MAX} characters`} className="sm:col-span-2">
            <Textarea id="description" rows={5} value={values.description} invalid={!!errors.description} onChange={(e) => set("description", e.target.value)} placeholder="Where it comes from, how it tastes, how to store it…" />
          </Field>
        </FormSection>

        <div className="flex flex-col-reverse gap-2 border-t border-zinc-100 pt-6 sm:flex-row sm:justify-end">
          <Link href={product ? `/products/${product.slug}` : "/products"} className={secondaryButtonClass}>
            Cancel
          </Link>
          <PrimaryButton type="submit" className="sm:px-10" disabled={pending} aria-busy={pending}>
            {pending ? "Saving…" : editing ? "Save changes" : "Create product"}
          </PrimaryButton>
        </div>
      </div>

      {/* Live preview */}
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <p className="mb-3 text-[11px] uppercase tracking-wider text-zinc-500">Live preview</p>
        <div inert className="rounded-md bg-zinc-100/70 p-4">
          <ProductCard product={preview} />
        </div>
        <p className="mt-3 text-[11px] text-zinc-500">This is how the product appears in grids and shelves.</p>
      </aside>

      <Dialog
        open={saved !== null}
        onClose={() => setSaved(null)}
        title={editing ? "Changes saved" : "Product created"}
        description={`${saved?.name ?? preview.name} is saved to the catalog.`}
        footer={
          editing ? (
            <>
              <Link href="/products" className={secondaryButtonClass}>
                All products
              </Link>
              <Link href={`/products/${saved?.slug ?? product!.slug}`} className={primaryButtonClass}>
                View product
              </Link>
            </>
          ) : (
            <>
              <button type="button" className={secondaryButtonClass} onClick={() => reset()}>
                Add another
              </button>
              <Link href={`/products/${saved?.slug ?? ""}`} className={primaryButtonClass}>
                View product
              </Link>
            </>
          )
        }
      >
        <Alert tone="success" title="Saved">
          It now appears in search, on its own page and in the product list.
        </Alert>
      </Dialog>
    </form>
  );
}

import type { Product } from "../data/catalog";
import ProductCard from "./ProductCard";

const layouts = {
  /** Best Seller / Just Landing / Related: 2 → 3 → 6 columns joined by 1px white gaps, on a `page-band`. */
  shelf: "grid grid-cols-2 gap-px bg-white md:grid-cols-3 lg:grid-cols-6",
  /** Top Saver: 2 → 4 columns with an 8px gap, beside the promo aside. */
  saver: "grid grid-cols-2 gap-2 md:grid-cols-4",
  /** Product list results: 2 → 3 → 4 columns joined by 1px hairlines, on white. */
  browse: "grid grid-cols-2 gap-px bg-zinc-100 ring-1 ring-zinc-100 md:grid-cols-3 xl:grid-cols-4",
};

/** `product-grid` from DESIGN.md: a grid of `product-card`s; optionally the first card is `product-card-highlight`. */
export default function ProductGrid({
  products,
  layout = "shelf",
  highlightFirst = false,
  confirmAdd = true,
  onAdded,
}: {
  products: Product[];
  layout?: keyof typeof layouts;
  highlightFirst?: boolean;
  confirmAdd?: boolean;
  onAdded?: () => void;
}) {
  return (
    <div className={layouts[layout]}>
      {products.map((p, i) => (
        <ProductCard key={p.name} product={p} highlight={highlightFirst && i === 0} confirmAdd={confirmAdd} onAdded={onAdded} />
      ))}
    </div>
  );
}

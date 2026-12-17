import Link from "next/link";
import { productHref, productSlug, unitPrice, type Product } from "../data/catalog";
import AddToCart from "./AddToCart";
import Price from "./Price";
import SalePill from "./SalePill";
import Stars from "./Stars";
import StockProgress from "./StockProgress";

export type { Product };

export default function ProductCard({
  product,
  highlight = false,
  confirmAdd = true,
  onAdded,
}: {
  product: Product;
  highlight?: boolean;
  /** Passed to `AddToCart`: `false` adds without the success dialog. */
  confirmAdd?: boolean;
  onAdded?: () => void;
}) {
  const p = product;
  const href = productHref(p);
  return (
    <div
      className={`group relative flex flex-col bg-white p-4 transition ${
        highlight
          ? "z-10 rounded-md shadow-[0_6px_30px_rgba(0,0,0,0.12)] ring-1 ring-zinc-100"
          : "hover:z-10 hover:rounded-md hover:shadow-[0_6px_30px_rgba(0,0,0,0.12)]"
      }`}
    >
      {p.sale && <SalePill className="absolute left-4 top-4 z-10">{p.sale}</SalePill>}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className={`mb-4 flex aspect-square items-center justify-center rounded ${p.bg} text-6xl transition group-hover:scale-[1.03]`}
      >
        <span>{p.emoji}</span>
      </Link>
      <p className="text-[11px] font-semibold text-zinc-900">{p.brand}</p>
      <h3 className="mt-0.5 line-clamp-2 text-xs text-sky-700 hover:underline">
        <Link href={href}>{p.name}</Link>
      </h3>
      <div className="mt-1">
        <Stars rating={p.rating} reviews={p.reviews} />
      </div>
      {p.unit && (
        <p className="mt-1 text-[11px] text-zinc-500">
          {p.unit}
          {unitPrice(p) && <span> · {unitPrice(p)}</span>}
        </p>
      )}
      <div className="mt-2">
        <Price price={p.price} oldPrice={p.oldPrice} />
      </div>

      {p.sold !== undefined && p.stock !== undefined && (
        <div className="mt-3">
          <StockProgress sold={p.sold} stock={p.stock} />
        </div>
      )}

      {/* Every card can be bought from; the highlighted one adds a quantity stepper. */}
      <div className="mt-auto pt-3">
        <AddToCart
          variant={highlight ? "compact" : "quick"}
          slug={productSlug(p)}
          name={p.name}
          emoji={p.emoji}
          bg={p.bg}
          price={p.price}
          unit={p.unit}
          confirm={confirmAdd}
          onAdded={onAdded}
        />
      </div>
    </div>
  );
}

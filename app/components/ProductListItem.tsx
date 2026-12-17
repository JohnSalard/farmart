import Link from "next/link";
import { productHref, type Product } from "../data/catalog";
import Price from "./Price";
import SalePill from "./SalePill";
import Stars from "./Stars";

/** `product-list-item` from DESIGN.md: the horizontal (list view) version of `product-card`. */
export default function ProductListItem({ product: p }: { product: Product }) {
  const href = productHref(p);
  return (
    <div className="group flex gap-5 bg-white p-4 transition hover:z-10 hover:rounded-md hover:shadow-[0_6px_30px_rgba(0,0,0,0.12)]">
      <Link href={href} tabIndex={-1} aria-hidden className={`relative flex aspect-square w-28 shrink-0 items-center justify-center rounded ${p.bg} text-5xl sm:w-36`}>
        {p.sale && <SalePill className="absolute left-2 top-2">{p.sale}</SalePill>}
        <span className="transition group-hover:scale-105">{p.emoji}</span>
      </Link>
      <div className="flex flex-1 flex-col gap-1">
        <p className="text-[11px] uppercase tracking-wider text-zinc-500">{p.category}</p>
        <p className="text-[11px] font-semibold text-zinc-800">{p.brand}</p>
        <h3 className="text-sm text-sky-700 hover:underline">
          <Link href={href}>{p.name}</Link>
        </h3>
        <Stars rating={p.rating} reviews={p.reviews} />
        {p.unit && <p className="text-[11px] text-zinc-500">{p.unit}</p>}
      </div>
      <div className="flex flex-col items-end justify-between gap-3">
        <Price price={p.price} oldPrice={p.oldPrice} />
        <Link href={href} className="rounded bg-amber-400 px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-amber-500">
          View
        </Link>
      </div>
    </div>
  );
}

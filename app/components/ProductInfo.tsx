import Link from "next/link";
import type { ProductDetailDto } from "../_lib/api/types";
import AddToCart from "./AddToCart";
import DealNote from "./DealNote";
import Price from "./Price";
import SalePill from "./SalePill";
import Stars from "./Stars";
import StockProgress from "./StockProgress";
import WishlistButton from "./WishlistButton";

/** The product detail info column (DESIGN.md → Page: Product detail, step 3), from `GET /api/v1/products/{slug}`. */
export default function ProductInfo({ product: p }: { product: ProductDetailDto }) {
  const sale = p.discountPercent ? `Save ${p.discountPercent}%` : null;
  return (
    <div className="flex flex-col">
      <p className="text-[11px] uppercase tracking-wider text-zinc-500">{p.brand}</p>
      <h1 className="mt-1 text-2xl font-bold leading-tight text-zinc-900">{p.name}</h1>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        <Stars rating={p.rating} reviews={p.reviewCount} size="md" />
        <span className="text-[11px] text-zinc-500">SKU: {p.sku}</span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-5">
        <Price price={p.price} oldPrice={p.oldPrice ?? undefined} size="lg" />
        {sale && <SalePill>{sale}</SalePill>}
      </div>
      {p.unit && (
        <p className="mt-1 text-[11px] text-zinc-500">
          {p.unit}
          {p.unitPrice && <span> · {p.unitPrice}</span>}
        </p>
      )}

      {sale && (
        <div className="mt-4">
          <DealNote />
        </div>
      )}

      <ul className="mt-5 space-y-1.5 text-sm text-zinc-600">
        <li>✓ Fresh stock, packed on the day of delivery</li>
        <li>✓ {p.category}</li>
        {!p.stock && <li>✓ In stock</li>}
      </ul>

      {p.stock && (
        <div className="mt-5 max-w-sm">
          <StockProgress sold={p.stock.sold} stock={p.stock.total} />
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 border-t border-zinc-100 pt-6">
        <AddToCart variant="full" slug={p.slug} name={p.name} emoji={p.emoji} bg={p.tile} price={p.price} unit={p.unit ?? undefined} />
        <div className="self-start">
          <WishlistButton slug={p.slug} name={p.name} />
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
        <dt className="text-zinc-500">Category</dt>
        <dd className="text-zinc-800">{p.category}</dd>
        <dt className="text-zinc-500">Brand</dt>
        <dd className="text-zinc-800">{p.brand}</dd>
      </dl>
      <Link href={`/products/${p.slug}/edit`} className="mt-4 self-start text-xs text-zinc-500 hover:text-amber-600">
        ✎ Edit product
      </Link>
    </div>
  );
}

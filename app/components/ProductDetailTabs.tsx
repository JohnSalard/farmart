import type { ProductDetailDto, ReviewListDto } from "../_lib/api/types";
import Stars from "./Stars";
import Tabs from "./Tabs";

function Description({ p }: { p: ProductDetailDto }) {
  return (
    <div className="grid gap-8 text-sm text-zinc-600 lg:grid-cols-[2fr_1fr]">
      <div className="max-w-[52ch] space-y-4">
        <p>{p.description}</p>
        <ul className="space-y-1.5">
          <li>• Pack size: {p.unit ?? "single item"}</li>
          <li>• Stored and delivered at the right temperature</li>
          <li>• Sourced from trusted local and international partners</li>
        </ul>
      </div>
      <div className="rounded-md bg-zinc-50 p-5">
        <p className="text-[11px] uppercase tracking-wider text-zinc-500">Storage</p>
        <p className="mt-2 text-xs text-zinc-600">{p.storage}</p>
      </div>
    </div>
  );
}

function AdditionalInfo({ p }: { p: ProductDetailDto }) {
  const rows = [
    ["Brand", p.brand],
    ["Category", p.category],
    ["Pack size", p.unit ?? "—"],
    ["SKU", p.sku],
    ["Availability", p.stock ? (p.stock.left > 0 ? `${p.stock.left} in stock` : "Sold out") : "In stock"],
  ];
  return (
    <table className="w-full max-w-xl text-left text-xs">
      <tbody className="divide-y divide-zinc-100">
        {rows.map(([k, v]) => (
          <tr key={k}>
            <th scope="row" className="w-40 py-3 font-semibold text-zinc-900">
              {k}
            </th>
            <td className="py-3 text-zinc-600">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function Reviews({ reviews }: { reviews: ReviewListDto }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
      <div className="rounded-md bg-zinc-50 p-6 text-center">
        <p className="text-3xl font-bold text-zinc-900">{reviews.average.toFixed(1)}</p>
        <div className="mt-1 flex justify-center">
          <Stars rating={reviews.average} reviews={reviews.count} size="md" />
        </div>
      </div>
      {reviews.items.length === 0 ? (
        <p className="text-sm text-zinc-500">No written reviews yet.</p>
      ) : (
        <ul className="divide-y divide-zinc-100">
          {reviews.items.map((r) => (
            <li key={`${r.author}-${r.createdAt}`} className="py-4 first:pt-0">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-zinc-900">{r.author}</span>
                <Stars rating={r.rating} />
                <time dateTime={r.createdAt} className="text-[11px] text-zinc-500">
                  {dateFormat.format(new Date(r.createdAt))}
                </time>
              </div>
              <p className="mt-1 text-sm text-zinc-600">{r.text}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * The product detail `tab`s: Description · Additional information · Reviews (n), from
 * `GET /api/v1/products/{slug}` and `GET /api/v1/products/{slug}/reviews`.
 */
export default function ProductDetailTabs({ product: p, reviews }: { product: ProductDetailDto; reviews: ReviewListDto }) {
  return (
    <Tabs
      items={[
        { label: "Description", content: <Description p={p} /> },
        { label: "Additional information", content: <AdditionalInfo p={p} /> },
        { label: `Reviews (${reviews.count})`, content: <Reviews reviews={reviews} /> },
      ]}
    />
  );
}

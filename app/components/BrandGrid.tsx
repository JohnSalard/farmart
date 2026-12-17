import { brandCardHref } from "../data/catalog";

type Offer = { brand: string; title: string; emoji: string; bg: string; category?: string; productBrand?: string };
import BrandCard from "./BrandCard";

/**
 * Featured brands as `brand-card`s: a swipeable row below `sm`, then 2 → 4 columns.
 * Each opens the product list for its offer (see `brandCardHref`). Pages pass `brands` from the API
 * (`GET /brands/featured`); `/design` and Storybook pass `sampleBrands`.
 */
export default function BrandGrid({ brands }: { brands: Offer[] }) {
  return (
    <div className="-mx-6 flex snap-x gap-4 overflow-x-auto px-6 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
      {brands.map((b) => (
        <BrandCard key={b.title} brand={b.brand} title={b.title} emoji={b.emoji} bg={b.bg} href={brandCardHref(b)} className="w-60 shrink-0 snap-start sm:w-auto" />
      ))}
    </div>
  );
}

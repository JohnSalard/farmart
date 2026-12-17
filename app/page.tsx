import Link from "next/link";
import { Suspense } from "react";
import { toCardProduct, type StoreInfoDto } from "./_lib/api/types";
import { loadHomeFeed } from "./_lib/data";
import BrandGrid from "./components/BrandGrid";
import CategoryGrid from "./components/CategoryGrid";
import { primaryButtonClass } from "./components/Button";
import Container from "./components/Container";
import DealNote from "./components/DealNote";
import EmptyState from "./components/EmptyState";
import { HeroBanner, HeroBannerAccent } from "./components/HeroBanner";
import PageBand from "./components/PageBand";
import PageShell from "./components/PageShell";
import PerksList from "./components/PerksList";
import ProductGrid from "./components/ProductGrid";
import ProductShelf from "./components/ProductShelf";
import SectionHeader from "./components/SectionHeader";
import SignUpPromo from "./components/SignUpPromo";

/** "14:00" → "2pm", "09:30" → "9:30am". */
function clock(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
}

const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** The header and footer prerender as the static shell; everything from the database streams in per request. */
export default function Home() {
  return (
    <PageShell>
      <Suspense
        fallback={
          <Container className="py-12">
            <p className="text-xs text-zinc-500">Loading today&apos;s shelves…</p>
          </Container>
        }
      >
        <HomeContent />
      </Suspense>
    </PageShell>
  );
}

/** Reads `GET /api/v1/home`'s data (via the shared query layer) and lays it out in page order. */
async function HomeContent() {
  const feed = await loadHomeFeed();
  const tabs = ["All", ...feed.bestSellers.categoryLinks];
  const noProducts = [feed.topSaver, feed.bestSellers, feed.newThisWeek].every((s) => s.items.length === 0);

  return (
    <>
      {/* ===== Hero: what Farmart is, then this week's deals ===== */}
      <PageBand as="section" className="py-8">
        <Container className="grid gap-5 lg:grid-cols-[2fr_1fr]">
          <HeroBanner
            as="h1"
            title="Fresh groceries, delivered today"
            cta="Start shopping"
            href="/products"
            art={
              <>
                <span>🥦</span>
                <span className="hidden sm:inline">🍓</span>
              </>
            }
          >
            <DeliveryPromise store={feed.store} />
          </HeroBanner>
          <HeroBannerAccent title="This week's deals" cta="See all deals" href="/products?sale=1" art="🏷️">
            Up to {feed.store.deals.bestDealPercent}% off fresh, bakery and pantry favourites.
          </HeroBannerAccent>
        </Container>
      </PageBand>

      {/* ===== Store promises ===== */}
      <Container as="section" aria-label="Why shop with Farmart" className="pt-8">
        <PerksList layout="strip" perks={feed.store.perks} />
      </Container>

      {noProducts ? (
        <Container as="section" className="py-12">
          <EmptyState title="No products yet" action={<Link href="/products/new" className={primaryButtonClass}>Add a product</Link>}>
            The store is empty. Add a product, or load the starter catalog with the starter seed (npm run db:seed).
          </EmptyState>
        </Container>
      ) : (
      <>
      {/* ===== Top Saver Today ===== */}
      <Container as="section" className="grid gap-6 py-12 lg:grid-cols-[1fr_280px]">
        <div>
          <SectionHeader title={feed.topSaver.title} linkLabel="All deals" linkHref="/products?sale=1">
            <DealNote />
          </SectionHeader>
          <ProductGrid products={feed.topSaver.items.map(toCardProduct)} layout="saver" highlightFirst />
        </div>
        <SignUpPromo />
      </Container>
      </>
      )}

      {/* ===== Browse by Category ===== */}
      <Container as="section" className="pb-12">
        <SectionHeader title="Browse by Category" />
        <CategoryGrid categories={feed.categories} />
      </Container>

      {/* ===== Featured Brands ===== */}
      <Container as="section" className="pb-12">
        <SectionHeader title="Featured Brands" />
        <BrandGrid
          brands={feed.featuredBrands.map((b) => ({ ...b, bg: b.tile, category: b.category ?? undefined, productBrand: b.productBrand ?? undefined }))}
        />
      </Container>

      {/* ===== Best Sellers + New This Week ===== */}
      {!noProducts && (
      <PageBand className="py-12">
        <ProductShelf title={feed.bestSellers.title} products={feed.bestSellers.items.map(toCardProduct)} tabs={tabs} highlightFirst />
        <ProductShelf title={feed.newThisWeek.title} products={feed.newThisWeek.items.map(toCardProduct)} tabs={tabs} className="mt-12" />
      </PageBand>
      )}
    </>
  );
}

function DeliveryPromise({ store }: { store: StoreInfoDto }) {
  return (
    <>
      Order before {clock(store.sameDayCutoff)} for same-day delivery. Free on orders over {money(store.freeDeliveryThreshold)}.
    </>
  );
}

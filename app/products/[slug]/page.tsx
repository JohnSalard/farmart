import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { toCardProduct } from "../../_lib/api/types";
import { loadProduct, loadRelatedProducts, productStaticParams, loadReviews, loadStoreBasics } from "../../_lib/data";
import Breadcrumb from "../../components/Breadcrumb";
import Container from "../../components/Container";
import PageBand from "../../components/PageBand";
import PageShell from "../../components/PageShell";
import PerksList from "../../components/PerksList";
import ProductDetailTabs from "../../components/ProductDetailTabs";
import ProductGallery from "../../components/ProductGallery";
import ProductInfo from "../../components/ProductInfo";
import ProductShelf from "../../components/ProductShelf";
import PromoPanel from "../../components/PromoPanel";
import RecordView from "../../components/RecordView";
import SalePill from "../../components/SalePill";
import { categoryHref } from "../../data/catalog";

/** Prerenders every product in the database at build time; products added later render on first visit. */
export async function generateStaticParams() {
  return productStaticParams();
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!product) return {};
  return {
    title: `${product.name} · Farmart Grocery`,
    description: `${product.name} by ${product.brand}, ${product.unit ?? ""} — $${product.price.toFixed(2)}`,
  };
}

/**
 * Product detail: the `GET /api/v1/products/{slug}`, `/related` and `/reviews` data, read through the cached
 * query layer (invalidated when a product is edited). Opening the page records it in recently viewed.
 */
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <PageShell buyBar>
      <Suspense
        fallback={
          <Container className="py-12">
            <p className="text-xs text-zinc-500">Loading product…</p>
          </Container>
        }
      >
        <ProductContent params={params} />
      </Suspense>
    </PageShell>
  );
}

/**
 * `params` is awaited inside `<Suspense>` (the Partial Prefetching pattern): a product that wasn't in the build,
 * or whose cache entry was just invalidated by an edit, serves the App Shell and streams in, instead of failing.
 */
async function ProductContent({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  const { slug } = await params;
  const p = await loadProduct(slug);
  if (!p) notFound();
  const [related, reviews, store] = await Promise.all([loadRelatedProducts(slug), loadReviews(slug), loadStoreBasics()]);

  return (
    <>
      <RecordView slug={p.slug} />
      <PageBand>
        <Container className="py-4">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Shop", href: "/products" },
              { label: p.category, href: categoryHref(p.category) },
              { label: p.name },
            ]}
          />
        </Container>
      </PageBand>

      <Container as="section" className="grid gap-10 py-12 lg:grid-cols-[1fr_1fr_280px]">
        <ProductGallery emoji={p.emoji} bg={p.tile} name={p.name} badge={p.discountPercent ? <SalePill>Save {p.discountPercent}%</SalePill> : undefined} />
        <ProductInfo product={p} />
        <aside className="flex flex-col gap-5">
          <PerksList perks={store.perks} />
          <PromoPanel headline="15% OFF">your first order when you sign up with your email.</PromoPanel>
        </aside>
      </Container>

      <Container as="section" className="pb-12">
        <ProductDetailTabs product={p} reviews={reviews ?? { average: p.rating, count: p.reviewCount, items: [] }} />
      </Container>

      <PageBand className="py-12">
        <ProductShelf title="Related Products" linkLabel="View All" products={related.map(toCardProduct)} />
      </PageBand>
    </>
  );
}

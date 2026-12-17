import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { loadProduct, loadProductInput, productStaticParams } from "../../../_lib/data";
import ProductFormPage from "../../../components/ProductFormPage";

export async function generateStaticParams() {
  return productStaticParams();
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]/edit">): Promise<Metadata> {
  const { slug } = await params;
  const p = await loadProduct(slug);
  return p ? { title: `Edit ${p.name} · Farmart Grocery` } : {};
}

/** Edit form pre-filled with the stored fields (`loadProductInput`); saving runs `PUT /products/{slug}`'s write. */
export default function EditProductPage({ params }: PageProps<"/products/[slug]/edit">) {
  return (
    <Suspense fallback={null}>
      <EditProduct params={params} />
    </Suspense>
  );
}

/** Awaits `params` inside `<Suspense>`, so a new or just-edited product renders on demand instead of failing. */
async function EditProduct({ params }: Pick<PageProps<"/products/[slug]/edit">, "params">) {
  const { slug } = await params;
  const [p, input] = await Promise.all([loadProduct(slug), loadProductInput(slug)]);
  if (!p || !input) notFound();

  return (
    <ProductFormPage
      title="Edit product"
      product={{ slug: p.slug, input, rating: p.rating, reviews: p.reviewCount, sold: p.stock?.sold }}
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Shop", href: "/products" },
        { label: p.name, href: `/products/${p.slug}` },
        { label: "Edit" },
      ]}
    />
  );
}

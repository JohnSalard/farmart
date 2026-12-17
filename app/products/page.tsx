import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { secondaryButtonClass } from "../components/Button";
import Container from "../components/Container";
import PageHeader from "../components/PageHeader";
import PageShell from "../components/PageShell";
import ProductBrowser from "../components/ProductBrowser";

export const metadata: Metadata = {
  title: "Shop All Products · Farmart Grocery",
  description: "Browse, filter and sort every product in the Farmart catalog.",
};

export default function ProductsPage() {
  return (
    <PageShell>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]}
        title="Shop All Products"
        action={
          <Link href="/products/new" className={secondaryButtonClass}>
            + Add product
          </Link>
        }
      />
      <Container as="section" className="py-12">
        <Suspense fallback={<p className="text-xs text-zinc-500">Loading products…</p>}>
          <ProductBrowser />
        </Suspense>
      </Container>
    </PageShell>
  );
}

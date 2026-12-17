import Link from "next/link";
import { primaryButtonClass } from "./components/Button";
import Container from "./components/Container";
import EmptyState from "./components/EmptyState";
import PageHeader from "./components/PageHeader";
import PageShell from "./components/PageShell";

/** 404 for unmatched URLs and unknown product slugs (see `proxy.ts`). */
export default function NotFound() {
  return (
    <PageShell>
      <PageHeader crumbs={[{ label: "Home", href: "/" }, { label: "Not found" }]} title="Page not found" />
      <Container as="section" className="py-12">
        <EmptyState
          emoji="🛒"
          title="We couldn't find that page"
          action={
            <Link href="/products" className={primaryButtonClass}>
              Browse all products
            </Link>
          }
        >
          The product may have been removed, or the link is mistyped.
        </EmptyState>
      </Container>
    </PageShell>
  );
}

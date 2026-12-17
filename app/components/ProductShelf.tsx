import type { Product } from "../data/catalog";
import Container from "./Container";
import ProductGrid from "./ProductGrid";
import SectionHeader, { FilterTabs } from "./SectionHeader";

/** A titled shelf: `section-header` (optional link and filter tabs) over a `shelf` `product-grid`. */
export default function ProductShelf({
  title,
  products,
  tabs,
  linkLabel,
  highlightFirst = false,
  className = "",
}: {
  title: string;
  products: Product[];
  tabs?: string[];
  linkLabel?: string;
  highlightFirst?: boolean;
  className?: string;
}) {
  return (
    <Container as="section" className={className}>
      <SectionHeader title={title} linkLabel={linkLabel}>
        {tabs && <FilterTabs tabs={tabs} label={`${title}: shop by category`} />}
      </SectionHeader>
      <ProductGrid products={products} highlightFirst={highlightFirst} />
    </Container>
  );
}

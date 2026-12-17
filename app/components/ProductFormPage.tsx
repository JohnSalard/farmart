import { loadBrandNames, loadCategories } from "../_lib/data";
import Container from "./Container";
import PageHeader from "./PageHeader";
import PageShell from "./PageShell";
import ProductForm, { type EditableProduct } from "./ProductForm";

/**
 * DESIGN.md → Page: Product form. Shared by `/products/new` and `/products/[slug]/edit`. Categories and brand
 * suggestions come from the database (cached); the form saves through the `saveProduct` Server Action.
 */
export default async function ProductFormPage({
  title,
  crumbs,
  product,
}: {
  title: string;
  crumbs: { label: string; href?: string }[];
  product?: EditableProduct;
}) {
  const [categories, brands] = await Promise.all([loadCategories(), loadBrandNames()]);
  return (
    <PageShell>
      <PageHeader crumbs={crumbs} title={title}>
        Fields marked <span className="text-red-600">*</span> are required.
      </PageHeader>
      <Container as="section" className="py-12">
        <ProductForm product={product} categories={categories} brands={brands} />
      </Container>
    </PageShell>
  );
}

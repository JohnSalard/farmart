import type { Metadata } from "next";
import ProductFormPage from "../../components/ProductFormPage";

export const metadata: Metadata = {
  title: "Add Product · Farmart Grocery",
};

export default function NewProductPage() {
  return (
    <ProductFormPage
      title="Add product"
      crumbs={[{ label: "Home", href: "/" }, { label: "Shop", href: "/products" }, { label: "Add product" }]}
    />
  );
}

import { toCardProduct, type ProductDto } from "../_lib/api/types";
import ProductGrid from "./ProductGrid";

/**
 * `CartSuggestions`: products that would take the cart to free delivery, from `GET /api/v1/cart/suggestions`.
 * On `/cart`, adding one shows no confirmation dialog: the card leaves the list as soon as it is in the cart, and
 * the line that appears above is the confirmation. Where the cart isn't on screen, pass `confirmAdd`.
 * Renders nothing without suggestions.
 */
export default function CartSuggestions({
  products,
  confirmAdd = false,
  onAdded,
}: {
  products: ProductDto[];
  confirmAdd?: boolean;
  onAdded?: () => void;
}) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="cart-suggestions">
      {/* Focusable from code: `CartView` moves focus here when the card that had it leaves the list. */}
      <h2 id="cart-suggestions" tabIndex={-1} className="mb-3 text-sm font-bold text-zinc-900">
        Get to free delivery
      </h2>
      <ProductGrid products={products.map(toCardProduct)} layout="saver" confirmAdd={confirmAdd} onAdded={onAdded} />
    </section>
  );
}

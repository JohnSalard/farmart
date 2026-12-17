import type { Metadata } from "next";
import CartView from "../components/CartView";
import PageShell from "../components/PageShell";
import UtilityPage from "../components/UtilityPage";

export const metadata: Metadata = { title: "Your Cart · Farmart Grocery" };

/** `GET /api/v1/cart` with quantity changes and removals, loaded in the browser for this session. */
export default function CartPage() {
  return (
    <PageShell>
      <UtilityPage title="Your Cart">
        <CartView />
      </UtilityPage>
    </PageShell>
  );
}

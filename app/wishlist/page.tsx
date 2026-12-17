import type { Metadata } from "next";
import { WISHLIST_EVENT } from "../_lib/api/types";
import PageShell from "../components/PageShell";
import ProductCollectionView from "../components/ProductCollectionView";
import UtilityPage from "../components/UtilityPage";

export const metadata: Metadata = { title: "Wishlist · Farmart Grocery" };

/** `GET /api/v1/wishlist`: products saved with ♡ Save on product detail, newest first. */
export default function WishlistPage() {
  return (
    <PageShell>
      <UtilityPage title="Wishlist">
        <ProductCollectionView
          path="/wishlist"
          event={WISHLIST_EVENT}
          emptyEmoji="♡"
          emptyTitle="Nothing saved yet"
          emptyBody="Tap ♡ Save on any product page to keep it here for later."
        />
      </UtilityPage>
    </PageShell>
  );
}

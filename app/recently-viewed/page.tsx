import type { Metadata } from "next";
import PageShell from "../components/PageShell";
import ProductCollectionView from "../components/ProductCollectionView";
import UtilityPage from "../components/UtilityPage";

export const metadata: Metadata = { title: "Recently Viewed · Farmart Grocery" };

/** `GET /api/v1/recently-viewed`: the last 24 product pages opened in this browser, newest first. */
export default function RecentlyViewedPage() {
  return (
    <PageShell>
      <UtilityPage title="Recently Viewed">
        <ProductCollectionView
          path="/recently-viewed"
          emptyEmoji="↺"
          emptyTitle="No recently viewed products"
          emptyBody="Products you open will show up here, newest first."
        />
      </UtilityPage>
    </PageShell>
  );
}

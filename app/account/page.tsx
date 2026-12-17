import type { Metadata } from "next";
import Link from "next/link";
import AccountView from "../components/AccountView";
import { primaryButtonClass } from "../components/Button";
import EmptyState from "../components/EmptyState";
import PageShell from "../components/PageShell";
import UtilityPage from "../components/UtilityPage";

export const metadata: Metadata = { title: "Account · Farmart Grocery" };

/** `GET /api/v1/account`. There is no sign-in yet, so it answers 401 and the page shows the empty state. */
export default function AccountPage() {
  return (
    <PageShell>
      <UtilityPage title="Account">
        <AccountView
          fallback={
            <EmptyState
              emoji="👤"
              title="Sign-in isn't available yet"
              action={
                <Link href="/products" className={primaryButtonClass}>
                  Browse products
                </Link>
              }
            >
              You can shop without an account: your cart, wishlist and recently viewed products are kept for this browser.
            </EmptyState>
          }
        />
      </UtilityPage>
    </PageShell>
  );
}

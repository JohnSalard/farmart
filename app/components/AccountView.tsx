"use client";

import { useApi } from "../_lib/api/client";
import type { AccountDto } from "../_lib/api/types";

/**
 * `/account`: asks `GET /api/v1/account`. The store has no sign-in yet, so the API answers `401` and the page
 * shows `fallback` (an `empty-state`). When sign-in exists, a signed-in shopper sees their email and offer here.
 */
export default function AccountView({ fallback }: { fallback: React.ReactNode }) {
  const { data, loading } = useApi<AccountDto>("/account");
  if (loading) return <p className="py-10 text-center text-xs text-zinc-500">Loading your account…</p>;
  if (!data) return <>{fallback}</>;
  const offer = data.firstOrderOffer;
  return (
    <dl className="grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-md bg-zinc-50 p-6 text-xs">
      <dt className="text-zinc-500">Email</dt>
      <dd className="text-zinc-900">{data.email}</dd>
      <dt className="text-zinc-500">First-order offer</dt>
      <dd className="text-zinc-900">
        {offer.percent}% off{offer.code && ` · code ${offer.code}`}
        {offer.redeemed && " (used)"}
      </dd>
    </dl>
  );
}

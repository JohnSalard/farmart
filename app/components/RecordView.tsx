"use client";

import { useEffect } from "react";
import { apiFetch } from "../_lib/api/client";

/**
 * Renders nothing. When a product detail page opens, it records the view with `POST /api/v1/recently-viewed`
 * (which moves the product to the front of `/recently-viewed`). A failure is ignored: history is best-effort.
 */
export default function RecordView({ slug }: { slug: string }) {
  useEffect(() => {
    apiFetch("/recently-viewed", { method: "POST", body: { slug } }).catch(() => {});
  }, [slug]);
  return null;
}

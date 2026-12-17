"use client";

import dynamic from "next/dynamic";
import "swagger-ui-react/swagger-ui.css";

/** Swagger UI touches `window` on load, so it only renders in the browser. `./swaggerUi` also fixes a Turbopack bundling bug. */
const SwaggerUI = dynamic(() => import("./swaggerUi"), {
  ssr: false,
  loading: () => <p className="py-10 text-sm text-zinc-500">Loading API reference…</p>,
});

/**
 * Swagger UI for the proposed API. The endpoints don't exist (the demo has no backend), so
 * "Try it out" is turned off: `supportedSubmitMethods` is empty.
 */
export default function ApiReference({ url }: { url: string }) {
  return <SwaggerUI url={url} supportedSubmitMethods={[]} docExpansion="list" defaultModelsExpandDepth={0} deepLinking />;
}

import { ApiError, api, Reply } from "../../../_lib/api/http";
import { slug } from "../../../_lib/api/validate";
import { getRecentlyViewed, recordView } from "../../../_lib/db/session";

/** `GET /api/v1/recently-viewed` (operationId `getRecentlyViewed`): newest first, at most 24. */
export const GET = api((_req, { sessionId }) => getRecentlyViewed(sessionId));

/** `POST /api/v1/recently-viewed` (operationId `recordProductView`): `{ slug }`, sent when a product page opens. */
export const POST = api(async (_req, { body, ensureSession }) => {
  const s = slug((await body()).slug);
  if (!recordView(ensureSession(), s)) throw new ApiError("not-found", `No product has the slug \`${s}\`.`, { title: "Product not found" });
  return new Reply(204);
});

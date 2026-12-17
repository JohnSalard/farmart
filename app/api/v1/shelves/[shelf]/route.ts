import { ApiError, api } from "../../../../_lib/api/http";
import { getShelf } from "../../../../_lib/db/queries";

/** `GET /api/v1/shelves/{shelf}` (operationId `getShelf`). Unknown shelves answer `404 not-found`. */
export const GET = api(async (_req, _api, ctx: RouteContext<"/api/v1/shelves/[shelf]">) => {
  const { shelf } = await ctx.params;
  const found = getShelf(shelf);
  if (!found) throw new ApiError("not-found", `There is no shelf called \`${shelf}\`.`, { title: "Shelf not found" });
  return found;
});

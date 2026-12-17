import { ApiError, api } from "../../../_lib/api/http";

/**
 * `GET /api/v1/account` (operationId `getAccount`). The store has no sign-in yet, so every caller is a guest
 * and gets `401`, which the `/account` page turns into its empty state.
 */
export const GET = api(() => {
  throw new ApiError("unauthorized", "Sign-in isn't available in this demo yet, so there's no account to show.", {}, { "WWW-Authenticate": 'Cookie realm="farmart"' });
});

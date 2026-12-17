import { api, clientKey, rateLimit, Reply } from "../../../_lib/api/http";
import { invalid } from "../../../_lib/api/validate";
import { recordSignup } from "../../../_lib/db/session";
import type { SignupAcceptedDto } from "../../../_lib/api/types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * `POST /api/v1/signups` (operationId `signUpForOffer`): `{ email }`. Stores the address and a code; the demo
 * sends no email. The answer is the same for new and known addresses, so it can't reveal who signed up.
 * Limited to 5 sign-ups per client and 50 in total per 10 minutes (the total holds when addresses are forged).
 */
export const POST = api(async (req, { body }) => {
  rateLimit(`signup:${clientKey(req)}`, 5, 10 * 60_000);
  rateLimit("signup", 50, 10 * 60_000); // after the per-client limit, so one blocked client can't use it up
  const raw = (await body()).email;
  const email = typeof raw === "string" ? raw.trim() : "";
  if (!EMAIL.test(email) || email.length > 254) throw invalid("email", "Enter a valid email address.");
  recordSignup(email);
  const accepted: SignupAcceptedDto = { message: "You're signed up for 15% off your first order. This demo store doesn't send email, so no code will arrive." };
  return new Reply(202, accepted);
});

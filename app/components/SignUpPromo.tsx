"use client";

import { useState } from "react";
import { ApiClientError, apiFetch } from "../_lib/api/client";
import type { SignupAcceptedDto } from "../_lib/api/types";
import { PrimaryButton } from "./Button";
import Dialog from "./Dialog";
import { Field, TextInput } from "./Form";
import PromoPanel from "./PromoPanel";

/**
 * The first-order offer: a `promo-panel` asking only for an email, sent to `POST /api/v1/signups`. A `202`
 * opens a `dialog` with the API's message (the demo stores the address but sends no email); a `422` shows its
 * field message under the input, and a `429` or network failure shows above the button.
 */
export default function SignUpPromo() {
  const [message, setMessage] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [pending, setPending] = useState(false);

  return (
    <>
      <PromoPanel
        headline="15% OFF"
        cta={pending ? "Signing up…" : "Get my 15% off"}
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const email = String(new FormData(form).get("email") ?? "");
          setPending(true);
          setFieldError(undefined);
          setFormError(undefined);
          try {
            const res = await apiFetch<SignupAcceptedDto>("/signups", { method: "POST", body: { email } });
            setMessage(res.message);
            form.reset();
          } catch (err) {
            const problem = err instanceof ApiClientError ? err : new ApiClientError(0, {});
            if (problem.problem.errors?.email) setFieldError(problem.problem.errors.email);
            else setFormError(`${problem.title}. ${problem.problem.detail ?? ""}`.trim());
          } finally {
            setPending(false);
          }
        }}
        fields={
          <>
            <Field id="signup-email" label="Email address" hint="We'll keep your code for your first order." error={fieldError}>
              <TextInput id="signup-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" invalid={!!fieldError} />
            </Field>
            {formError && (
              <p role="alert" className="text-[11px] text-red-700">
                {formError}
              </p>
            )}
          </>
        }
      >
        your first order when you sign up with your email.
      </PromoPanel>
      <Dialog
        open={message !== null}
        onClose={() => setMessage(null)}
        title="Thanks for signing up"
        description={message ?? ""}
        footer={<PrimaryButton onClick={() => setMessage(null)}>Back to shopping</PrimaryButton>}
      />
    </>
  );
}

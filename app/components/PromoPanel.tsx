import { PrimaryButton } from "./Button";

/**
 * `promo-panel` / `promo-panel-headline` from DESIGN.md: a centered orange-50
 * aside with an orange `display` headline, `body-md` copy, a labelled `field`
 * and a full-width `button-primary`. Without `cta` it renders as a plain offer
 * card (headline + copy), as on the product detail aside.
 */
export default function PromoPanel({
  headline,
  children,
  cta,
  fields,
  onSubmit,
}: {
  headline: string;
  children: React.ReactNode;
  cta?: string;
  /** The `field`s of the form. */
  fields?: React.ReactNode;
  onSubmit?: React.FormEventHandler<HTMLFormElement>;
}) {
  return (
    <aside className="flex flex-col items-center self-start rounded-md bg-orange-50 p-8 text-center">
      <p className="text-3xl font-bold text-orange-700">{headline}</p>
      <p className="mt-2 text-sm text-zinc-800">{children}</p>
      {cta && (
        <form className="mt-6 flex w-full flex-col gap-3 text-left" onSubmit={onSubmit}>
          {fields}
          <PrimaryButton type="submit" block>
            {cta}
          </PrimaryButton>
        </form>
      )}
    </aside>
  );
}

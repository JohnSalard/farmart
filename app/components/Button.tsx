type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { block?: boolean };

/** Class strings so links (`<Link>`) can look like buttons. */
export const primaryButtonClass =
  "inline-flex items-center justify-center rounded bg-amber-400 px-6 py-2.5 text-xs font-semibold text-zinc-900 hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-50";
/** `button-hero`: a white button on colored banners. */
export const heroButtonClass =
  "inline-flex items-center justify-center rounded bg-white px-5 py-2.5 text-xs font-semibold text-zinc-800 shadow-sm hover:bg-zinc-50";
/** `button-category`: the amber "Shop by category" trigger. */
export const categoryButtonClass =
  "inline-flex items-center gap-2 rounded bg-amber-400 px-4 py-2 text-xs font-bold uppercase text-zinc-900 hover:bg-amber-500";
export const secondaryButtonClass =
  "inline-flex items-center justify-center rounded border border-zinc-200 bg-white px-6 py-2.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50";

/** `button-primary` from DESIGN.md */
export function PrimaryButton({ block, className = "", ...props }: ButtonProps) {
  return <button type="button" {...props} className={`${primaryButtonClass} ${block ? "w-full" : ""} ${className}`} />;
}

/** `button-secondary` from DESIGN.md */
export function SecondaryButton({ block, className = "", ...props }: ButtonProps) {
  return <button type="button" {...props} className={`${secondaryButtonClass} ${block ? "w-full" : ""} ${className}`} />;
}

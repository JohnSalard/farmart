/**
 * Form controls from DESIGN.md: `field`, `input`, `input-error`, `select`,
 * `textarea`, `checkbox`. All share the `input` look; errors turn the border
 * and helper text `sale` red.
 */

const base =
  "w-full rounded border bg-white px-3 py-2.5 text-xs text-zinc-800 placeholder:text-zinc-500 disabled:bg-zinc-50 disabled:text-zinc-400";

export function inputClass(invalid?: boolean) {
  return `${base} ${invalid ? "border-red-600 focus:border-red-600" : "border-zinc-200 focus:border-amber-400"}`;
}

export function Field({
  id,
  label,
  hint,
  error,
  required,
  children,
  className = "",
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-xs font-semibold text-zinc-900">
        {label}
        {required && <span className="ml-0.5 text-red-600" aria-hidden>*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[11px] text-red-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-[11px] text-zinc-500">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

type Invalid = { invalid?: boolean };

export function TextInput({ invalid, className = "", ...props }: React.InputHTMLAttributes<HTMLInputElement> & Invalid) {
  return (
    <input
      {...props}
      aria-invalid={invalid || undefined}
      aria-describedby={props.id ? `${props.id}-${invalid ? "error" : "hint"}` : undefined}
      className={`${inputClass(invalid)} ${className}`}
    />
  );
}

/** Text input with a fixed prefix such as "$". */
export function AffixInput({ prefix, invalid, ...props }: React.InputHTMLAttributes<HTMLInputElement> & Invalid & { prefix: string }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs text-zinc-500">{prefix}</span>
      <TextInput {...props} invalid={invalid} className="pl-6" />
    </div>
  );
}

export function Select({ invalid, className = "", children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & Invalid) {
  return (
    <select
      {...props}
      aria-invalid={invalid || undefined}
      aria-describedby={props.id ? `${props.id}-${invalid ? "error" : "hint"}` : undefined}
      className={`${inputClass(invalid)} cursor-pointer ${className}`}
    >
      {children}
    </select>
  );
}

export function Textarea({ invalid, className = "", ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & Invalid) {
  return (
    <textarea
      {...props}
      aria-invalid={invalid || undefined}
      aria-describedby={props.id ? `${props.id}-${invalid ? "error" : "hint"}` : undefined}
      className={`${inputClass(invalid)} min-h-24 resize-y leading-relaxed ${className}`}
    />
  );
}

export function Checkbox({
  label,
  count,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: React.ReactNode; count?: number }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-600 hover:text-zinc-900">
      <input type="checkbox" {...props} className="h-3.5 w-3.5 cursor-pointer rounded-sm accent-amber-400" />
      <span className="flex-1">{label}</span>
      {count !== undefined && <span className="text-[11px] text-zinc-500">({count})</span>}
    </label>
  );
}

/** `form-section` from DESIGN.md: a bordered panel grouping related fields. */
export function FormSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-md bg-white p-6 ring-1 ring-zinc-200">
      <h2 className="text-sm font-bold text-zinc-900">{title}</h2>
      {description && <p className="mt-0.5 text-[11px] text-zinc-500">{description}</p>}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

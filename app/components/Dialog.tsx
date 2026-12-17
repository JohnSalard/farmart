"use client";

import { useId, useLayoutEffect, useRef } from "react";

/**
 * Modal dialog per DESIGN.md (`dialog`, `dialog-scrim`, `dialog-header`,
 * `dialog-close`, `dialog-footer`). Built on the native <dialog> element:
 * showModal() gives focus trapping, an inert page and Esc-to-close for free.
 */
export default function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  // The cleanup also runs when Next hides the page on navigation (`cacheComponents` keeps it mounted in an
  // <Activity>). A modal dialog left open there would keep the destination page inert.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !open) return;
    if (!el.open) el.showModal();
    return () => el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      // `close` is queued, so it can arrive after the dialog was opened again (dev runs effects twice).
      onClose={(e) => {
        if (!e.currentTarget.open) onClose();
      }}
      onClick={(e) => {
        // Click on the scrim (outside the panel) closes the dialog.
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg bg-white p-0 text-zinc-800 shadow-[0_6px_30px_rgba(0,0,0,0.12)] backdrop:bg-zinc-900/40"
    >
      <div className="p-6">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <h2 id={titleId} className="text-xl font-bold text-zinc-900">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1 text-sm text-zinc-500">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs text-zinc-600 hover:bg-zinc-200"
          >
            ✕
          </button>
        </div>

        {children && <div className="mt-5">{children}</div>}

        {footer && (
          <div className="mt-6 flex flex-col-reverse gap-2 border-t border-zinc-100 pt-4 sm:flex-row sm:justify-end">
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}

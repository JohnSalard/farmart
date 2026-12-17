"use client";

import { useState } from "react";
import { PrimaryButton, SecondaryButton } from "../../components/Button";
import Dialog from "../../components/Dialog";

type Kind = "confirm" | "form" | "product" | null;

const inputCls =
  "w-full rounded border border-zinc-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-amber-400";

/** Static, always-visible anatomy of the dialog (not modal). */
function Anatomy() {
  return (
    <div className="relative flex items-center justify-center rounded-md bg-zinc-900/40 p-6 sm:p-10">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-[0_6px_30px_rgba(0,0,0,0.12)]">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <p className="text-xl font-bold text-zinc-900">Remove item?</p>
            <p className="mt-1 text-sm text-zinc-500">British Beef Mince (10% Fat) will be removed from your cart.</p>
          </div>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs text-zinc-600">
            ✕
          </span>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 border-t border-zinc-100 pt-4 sm:flex-row sm:justify-end">
          <span className="rounded border border-zinc-200 bg-white px-6 py-2.5 text-center text-xs font-semibold text-zinc-800">
            Cancel
          </span>
          <span className="rounded bg-amber-400 px-6 py-2.5 text-center text-xs font-semibold text-zinc-900">Remove</span>
        </div>
      </div>
      {[
        ["dialog-scrim", "left-3 top-3"],
        ["dialog-close", "right-3 top-3"],
        ["dialog-footer", "bottom-3 right-3"],
      ].map(([label, pos]) => (
        <span key={label} className={`absolute ${pos} rounded-sm bg-white px-1.5 py-0.5 font-mono text-[11px] text-zinc-500`}>
          {label}
        </span>
      ))}
    </div>
  );
}

export default function DialogDemo() {
  const [open, setOpen] = useState<Kind>(null);
  const close = () => setOpen(null);

  return (
    <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
      <Anatomy />

      <div className="flex flex-col justify-center gap-3 rounded-md bg-zinc-50 p-6">
        <p className="text-[11px] uppercase tracking-wider text-zinc-500">Try it · opens a real modal</p>
        <SecondaryButton onClick={() => setOpen("confirm")}>Confirm · Remove from cart</SecondaryButton>
        <SecondaryButton onClick={() => setOpen("form")}>Form · Member sign-up</SecondaryButton>
        <SecondaryButton onClick={() => setOpen("product")}>Content · Product quick view</SecondaryButton>
        <p className="mt-2 text-[11px] text-zinc-500">
          Close with ✕, Esc, the cancel button or a click on the scrim.
        </p>
      </div>

      <Dialog
        open={open === "confirm"}
        onClose={close}
        title="Remove item?"
        description="British Beef Mince (10% Fat) will be removed from your cart."
        footer={
          <>
            <SecondaryButton onClick={close}>Cancel</SecondaryButton>
            <PrimaryButton onClick={close}>Remove</PrimaryButton>
          </>
        }
      />

      <Dialog
        open={open === "form"}
        onClose={close}
        title="Get 15% OFF"
        description="15% off your first order when you sign up with your email."
        footer={
          <>
            <SecondaryButton onClick={close}>Not now</SecondaryButton>
            <PrimaryButton onClick={close}>Get my 15% off</PrimaryButton>
          </>
        }
      >
        <form className="flex flex-col gap-3" onSubmit={(e) => e.preventDefault()}>
          <input type="email" placeholder="✉  Email address" className={inputCls} />
          <input type="password" placeholder="🔒  Password" className={inputCls} />
        </form>
      </Dialog>

      <Dialog
        open={open === "product"}
        onClose={close}
        title="Blood Oranges, 1kg Net"
        footer={
          <>
            <SecondaryButton onClick={close}>Continue shopping</SecondaryButton>
            <PrimaryButton onClick={close}>Add To Cart</PrimaryButton>
          </>
        }
      >
        <div className="flex gap-4">
          <div className="flex aspect-square w-28 shrink-0 items-center justify-center rounded bg-orange-50 text-6xl">
            <span aria-hidden>🍊</span>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-zinc-800">Brand Name</p>
            <p className="mt-1 text-[11px] text-amber-400">
              ★★★★<span className="text-zinc-300">★</span> <span className="text-zinc-500">(1)</span>
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">1kg</p>
            <p className="mt-2 text-sm font-semibold text-zinc-900">$12.35</p>
            <p className="mt-2 text-xs text-zinc-500">Sweet, deep-red Sicilian blood oranges. Great for juice.</p>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

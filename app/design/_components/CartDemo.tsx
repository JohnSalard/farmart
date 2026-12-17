"use client";

import { useState } from "react";
import CartLine from "../../components/CartLine";
import CartSummary from "../../components/CartSummary";
import { sampleProducts as topSaver } from "../../data/samples";
import { sampleCart } from "../../data/samples";

/** `CartLine` + `CartSummary` on local state (the real `/cart` calls the API); totals follow the server's rule. */
export default function CartDemo() {
  const [lines, setLines] = useState(() => [
    { product: topSaver[0], quantity: 1 },
    { product: topSaver[3], quantity: 2 },
  ]);
  const cart = sampleCart(lines);
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <ul className="divide-y divide-zinc-100 border-y border-zinc-100">
        {cart.items.map((line, i) => (
          <CartLine
            key={line.product.slug}
            line={line}
            onQuantity={(quantity) => setLines(lines.map((l, j) => (j === i ? { ...l, quantity } : l)))}
            onRemove={() => setLines(lines.filter((_, j) => j !== i))}
          />
        ))}
      </ul>
      <CartSummary cart={cart} />
    </div>
  );
}

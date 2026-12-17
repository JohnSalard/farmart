import { useState } from "react";
import preview from "../.storybook/preview";
import CartLine from "../app/components/CartLine";
import CartSuggestions from "../app/components/CartSuggestions";
import CartSummary from "../app/components/CartSummary";
import { sampleProducts } from "../app/data/samples";

const topSaver = sampleProducts.slice(0, 4);
const bestSeller = sampleProducts.slice(4);
import { productDto, sampleCart } from "../app/data/samples";

/** The `/cart` composites: `CartLine` rows and the `CartSummary` totals panel, on API-shaped sample data. */
const meta = preview.meta({
  title: "Commerce/Cart",
  component: CartSummary,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: { cart: sampleCart([{ product: topSaver[0], quantity: 1 }]) },
});
export default meta;

/** Under $50: delivery is charged and the summary nudges toward free delivery. */
export const Summary = meta.story({});

/** $50 or more: delivery is free and the nudge disappears. */
export const FreeDelivery = meta.story({ args: { cart: sampleCart([{ product: topSaver[0], quantity: 5 }]) } });

/** Lines with a working stepper and Remove, on local state (the page wires them to the API). */
export const Lines = meta.story({
  render: () => {
    const [lines, setLines] = useState([
      { product: topSaver[0], quantity: 1 },
      { product: bestSeller[0], quantity: 2 },
    ]);
    const cart = sampleCart(lines);
    return (
      <div className="grid max-w-4xl gap-8 md:grid-cols-[1fr_320px]">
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
  },
});
export const Suggestions = meta.story({ render: () => <CartSuggestions products={topSaver.slice(0, 4).map(productDto)} /> });

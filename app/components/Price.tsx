/** `price` / `price-lg`: sale price turns red with the old price struck through in `subtle`. */
export default function Price({
  price,
  oldPrice,
  size = "md",
}: {
  price: number;
  oldPrice?: number;
  size?: "md" | "lg";
}) {
  const lg = size === "lg";
  return (
    <p className={lg ? "flex items-baseline gap-2" : "text-sm"}>
      <span
        className={`${lg ? "text-2xl font-bold" : "font-semibold"} ${oldPrice ? "text-red-600" : "text-zinc-900"}`}
      >
        ${price.toFixed(2)}
      </span>
      {oldPrice && (
        <span className={`${lg ? "text-sm" : "ml-1.5 text-xs"} text-zinc-500 line-through`}>
          ${oldPrice.toFixed(2)}
        </span>
      )}
    </p>
  );
}

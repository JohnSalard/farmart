/** Rating stars: amber filled, `disabled` empty, review count in `subtle`. */
export default function Stars({
  rating,
  reviews,
  size = "sm",
}: {
  rating: number;
  reviews?: number;
  size?: "sm" | "md";
}) {
  return (
    <div className={`flex items-center gap-1 ${size === "md" ? "text-sm" : "text-[11px]"}`}>
      <span className="text-amber-400" role="img" aria-label={`Rated ${rating} out of 5`}>
        <span aria-hidden>{"★".repeat(rating)}</span>
        <span aria-hidden className="text-zinc-300">
          {"★".repeat(5 - rating)}
        </span>
      </span>
      {reviews !== undefined && (
        <span className={size === "md" ? "text-xs text-zinc-500" : "text-zinc-500"}>
          <span className="sr-only">from </span>({reviews}
          {size === "md" ? (reviews === 1 ? " review" : " reviews") : <span className="sr-only">{reviews === 1 ? " review" : " reviews"}</span>})
        </span>
      )}
    </div>
  );
}

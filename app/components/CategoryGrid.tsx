import { categoryHref } from "../data/catalog";
import CategoryTile from "./CategoryTile";

/**
 * Every category as a `category-tile`. Below `sm` it is one swipeable row (so the home page stays short
 * on phones); then 4 → 8 columns. Each links to the product list, preselected. Pages pass `categories` from
 * the API (`GET /categories`); `/design` and Storybook pass `sampleCategories`.
 */
export default function CategoryGrid({
  categories,
  activeIndex,
}: {
  categories: { name: string; icon: string }[];
  activeIndex?: number;
}) {
  return (
    <div className="-mx-6 flex snap-x gap-3 overflow-x-auto px-6 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-8">
      {categories.map((c, i) => (
        <CategoryTile
          key={c.name}
          name={c.name}
          icon={c.icon}
          href={categoryHref(c.name)}
          active={i === activeIndex}
          className="w-28 shrink-0 snap-start sm:w-auto"
        />
      ))}
    </div>
  );
}

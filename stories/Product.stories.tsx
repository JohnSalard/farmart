import preview from "../.storybook/preview";
import BuyBar from "../app/components/BuyBar";
import ProductCard from "../app/components/ProductCard";
import ProductGallery from "../app/components/ProductGallery";
import ProductGrid from "../app/components/ProductGrid";
import ProductListItem from "../app/components/ProductListItem";
import SalePill from "../app/components/SalePill";
import { sampleProducts } from "../app/data/samples";

const topSaver = sampleProducts.slice(0, 4);
const bestSeller = sampleProducts.slice(4);

/** `product-card` / `product-card-highlight`, `product-grid`, `product-list-item`, `product-gallery`. */
const meta = preview.meta({
  title: "Product/ProductCard",
  component: ProductCard,
  tags: ["autodocs"],
  args: { product: bestSeller[1], highlight: false },
  argTypes: { product: { control: false } },
  render: (args) => (
    <div className="w-56">
      <ProductCard {...args} />
    </div>
  ),
});

export const Default = meta.story({});
export const Highlighted = meta.story({ args: { product: topSaver[0], highlight: true } });
export const ShelfGrid = meta.story({
  render: () => (
    <div className="bg-zinc-100/70 p-4">
      <ProductGrid products={bestSeller} highlightFirst />
    </div>
  ),
});
export const SaverGrid = meta.story({ render: () => <ProductGrid products={topSaver} layout="saver" highlightFirst /> });
export const ListItem = meta.story({ render: () => <ProductListItem product={topSaver[1]} /> });
export const Gallery = meta.story({
  render: () => (
    <div className="max-w-md">
      <ProductGallery emoji="🍊" bg="bg-orange-50" name="Blood Oranges" badge={<SalePill>Save 17%</SalePill>} />
    </div>
  ),
});
export const MobileBuyBar = meta.story({
  render: () => (
    <div className="w-[390px]">
      <BuyBar fixed={false} summary="1 × Blood Oranges, 1kg Net" total="$12.35" />
    </div>
  ),
});

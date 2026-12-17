import preview from "../.storybook/preview";
import CountBadge from "../app/components/CountBadge";
import DealNote from "../app/components/DealNote";
import DeliveryProgress from "../app/components/DeliveryProgress";
import Price from "../app/components/Price";
import SalePill from "../app/components/SalePill";
import Stars from "../app/components/Stars";
import StockProgress from "../app/components/StockProgress";

/** Small commerce atoms: `price`, `sale-pill`, `rating-stars`, `stock-progress`, `delivery-progress`, `count-badge`, `deal-note`. */
const meta = preview.meta({
  title: "Commerce/Price",
  component: Price,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { price: 12.7 },
  argTypes: { size: { control: "inline-radio", options: ["md", "lg"] } },
});

export const Regular = meta.story({});
export const OnSale = meta.story({ args: { price: 26.86, oldPrice: 32 } });
export const Large = meta.story({ args: { price: 26.86, oldPrice: 32, size: "lg" } });
export const Pill = meta.story({ render: () => <SalePill>Save 17%</SalePill> });
export const Rating = meta.story({
  render: () => (
    <div className="flex flex-col gap-2">
      <Stars rating={4} reviews={3} />
      <Stars rating={5} reviews={12} size="md" />
    </div>
  ),
});
export const Stock = meta.story({
  render: () => (
    <div className="w-64">
      <StockProgress sold={15} stock={50} />
      <div className="mt-3">
        <StockProgress sold={30} stock={40} />
      </div>
    </div>
  ),
});
export const Delivery = meta.story({
  render: () => (
    <div className="flex w-64 flex-col gap-3">
      <DeliveryProgress delivery={{ freeThreshold: 50, remainingForFree: 12.6, fee: 4.99 }} />
      <DeliveryProgress delivery={{ freeThreshold: 50, remainingForFree: 0, fee: 0 }} />
    </div>
  ),
});
export const Badges = meta.story({
  render: () => (
    <div className="flex gap-8">
      <CountBadge icon="♡" count={0} />
      <CountBadge icon="🛒" count={3} />
    </div>
  ),
});
export const DealsNote = meta.story({ render: () => <DealNote /> });

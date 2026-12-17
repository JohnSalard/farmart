import preview from "../.storybook/preview";
import BrandCard from "../app/components/BrandCard";
import CategoryTile from "../app/components/CategoryTile";
import { HeroBanner, HeroBannerAccent } from "../app/components/HeroBanner";
import PromoPanel from "../app/components/PromoPanel";
import SignUpPromo from "../app/components/SignUpPromo";

/** `hero-banner` / `hero-banner-accent`, `promo-panel`, `category-tile`, `brand-card`. */
const meta = preview.meta({
  title: "Marketing/HeroBanner",
  component: HeroBanner,
  tags: ["autodocs"],
  args: { title: "Fresh groceries, delivered today", cta: "Start shopping", art: "🥦", children: "Order before 2pm for same-day delivery. Free on orders over $50." },
  argTypes: { art: { control: "text" } },
});

export const Hero = meta.story({});
export const Accent = meta.story({
  render: () => (
    <div className="max-w-sm">
      <HeroBannerAccent title="This week's deals" cta="See all deals" art="🏷️">
        Up to 31% off fresh, bakery and pantry favourites.
      </HeroBannerAccent>
    </div>
  ),
});
export const SignUp = meta.story({
  render: () => (
    <div className="w-72">
      <SignUpPromo />
    </div>
  ),
});
export const OfferCard = meta.story({
  render: () => (
    <div className="w-72">
      <PromoPanel headline="15% OFF">your first order when you sign up with your email.</PromoPanel>
    </div>
  ),
});
export const Categories = meta.story({
  render: () => (
    <div className="flex gap-4">
      <CategoryTile className="w-32" name="Fruits & Vegetables" icon="🍊" href="#" />
      <CategoryTile className="w-32" name="Breads & Sweets" icon="🥖" href="#" active />
    </div>
  ),
});
export const Brand = meta.story({
  render: () => <BrandCard className="w-56" brand="Foodpouch" title="New Snacks Release" emoji="🍿" bg="bg-indigo-100" />,
});

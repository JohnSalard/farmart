import BrandCard from "../../components/BrandCard";
import { categoryButtonClass, heroButtonClass, PrimaryButton, primaryButtonClass, SecondaryButton, secondaryButtonClass } from "../../components/Button";
import CategoryTile from "../../components/CategoryTile";
import CountBadge from "../../components/CountBadge";
import DealNote from "../../components/DealNote";
import { TextInput } from "../../components/Form";
import SalePill from "../../components/SalePill";
import SearchBar from "../../components/SearchBar";
import DeliveryProgress from "../../components/DeliveryProgress";
import StockProgress from "../../components/StockProgress";
import { sampleCategories } from "../../data/samples";
import { Spec } from "./Doc";

/** Buttons, badges, pills, notes, search, inputs, progress and tiles. */
export default function ControlSpecs() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <Spec name="button-primary">
        <PrimaryButton>Add To Cart</PrimaryButton>
      </Spec>
      <Spec name="button-primary-hover">
        <span className={primaryButtonClass.replace("bg-amber-400", "bg-amber-500")}>Add To Cart</span>
      </Spec>
      <Spec name="button-category">
        <button type="button" className={categoryButtonClass}>
          ☰ Shop by category
        </button>
      </Spec>
      <Spec name="button-secondary">
        <SecondaryButton>Cancel</SecondaryButton>
      </Spec>
      <Spec name="button-secondary-hover">
        <span className={secondaryButtonClass.replace("bg-white", "bg-zinc-50")}>Cancel</span>
      </Spec>
      <Spec name="button-hero">
        <span className="rounded bg-slate-200 p-4">
          <button type="button" className={heroButtonClass}>Start shopping</button>
        </span>
      </Spec>

      <Spec name="count-badge">
        <div className="flex gap-8">
          <CountBadge icon="♡" count={0} />
          <CountBadge icon="🛒" count={3} />
        </div>
      </Spec>
      <Spec name="sale-pill">
        <SalePill>Save 17%</SalePill>
      </Spec>
      <Spec name="deal-note">
        <DealNote />
      </Spec>

      <div className="sm:col-span-2">
        <Spec name="search-bar">
          <SearchBar className="flex w-full" categories={sampleCategories} />
        </Spec>
      </div>
      <Spec name="input / input-focus">
        <div className="flex w-full flex-col gap-3">
          <TextInput type="email" aria-label="Email address" placeholder="✉  Email address" />
          <TextInput type="text" aria-label="Focused input example" placeholder="Focused" className="border-amber-400" />
        </div>
      </Spec>
      <Spec name="stock-progress · stock-progress-fill · stock-progress-fill-low · stock-progress-caption-low">
        <div className="flex w-full flex-col gap-3">
          <StockProgress sold={15} stock={50} />
          <StockProgress sold={30} stock={40} />
        </div>
      </Spec>
      <Spec name="delivery-progress · delivery-progress-fill">
        <div className="flex w-full flex-col gap-3">
          <DeliveryProgress delivery={{ freeThreshold: 50, remainingForFree: 12.6, fee: 4.99 }} />
          <DeliveryProgress delivery={{ freeThreshold: 50, remainingForFree: 0, fee: 0 }} />
        </div>
      </Spec>

      <Spec name="category-tile">
        <CategoryTile className="w-32" name="Fruits & Vegetables" icon="🍊" href="/products?category=Fruits%20%26%20Vegetables" />
      </Spec>
      <Spec name="category-tile-active (hover / focus lift)">
        <CategoryTile className="w-32" name="Breads & Sweets" icon="🥖" href="/products?category=Breads%20%26%20Sweets" active />
      </Spec>
      <div className="sm:col-span-2">
        <Spec name="brand-card · brand-card-hover">
          <BrandCard className="w-56" brand="Foodpouch" title="New Snacks Release" emoji="🍿" bg="bg-indigo-100" />
        </Spec>
      </div>
    </div>
  );
}

import Link from "next/link";
import { HeroBanner, HeroBannerAccent } from "../../components/HeroBanner";
import PageBand from "../../components/PageBand";
import ProductGallery from "../../components/ProductGallery";
import ProductGrid from "../../components/ProductGrid";
import PromoPanel from "../../components/PromoPanel";
import SignUpPromo from "../../components/SignUpPromo";
import SalePill from "../../components/SalePill";
import { productHref, productSlug } from "../../data/catalog";
import CartSuggestions from "../../components/CartSuggestions";
import { productDto, sampleProducts as topSaver } from "../../data/samples";
import WishlistButton from "../../components/WishlistButton";
import CartDemo from "./CartDemo";
import DialogDemo from "./DialogDemo";
import { DocLabel } from "./Doc";

const [sampleProduct, saleProduct, plainProduct, orangeProduct] = topSaver;

/** Larger specimens: gallery, dialog, product grid, banners and promo panel. */
export default function FeatureSpecs() {
  return (
    <>
      <DocLabel className="mb-4 mt-10">product-gallery · product-gallery-thumb-active</DocLabel>
      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <ProductGallery emoji="🍊" bg="bg-orange-50" name="Blood Oranges" badge={<SalePill>Save 17%</SalePill>} />
        <div className="flex flex-col justify-center gap-3 rounded-md bg-zinc-50 p-6 text-sm text-zinc-600">
          <p>
            Large square pastel art tile with the product emoji at 160–192px and <code className="font-mono text-xs">drop-shadow-xl</code>, the sale pill pinned top-left.
          </p>
          <p>Four thumbnails below; the active one gets a 2px amber ring. Click to switch the view.</p>
          <Link href={productHref(orangeProduct)} className="text-xs font-semibold text-sky-700 hover:underline">
            See it on a product detail page ›
          </Link>
        </div>
      </div>

      <DocLabel className="mb-4 mt-10">
        dialog · dialog-scrim · dialog-header · dialog-close · dialog-footer
      </DocLabel>
      <DialogDemo />

      <DocLabel className="mb-4 mt-10">
        product-grid · product-card · product-card-name · product-card-highlight
      </DocLabel>
      <PageBand className="p-4">
        <ProductGrid products={[sampleProduct, saleProduct, plainProduct, orangeProduct]} highlightFirst />
      </PageBand>

      <DocLabel className="mb-4 mt-10">
        hero-banner · hero-banner-accent · promo-panel · promo-panel-headline
      </DocLabel>
      <div className="grid gap-5 lg:grid-cols-[2fr_1fr_280px]">
        <HeroBanner as="h3" title="Fresh groceries, delivered today" cta="Start shopping" art="🥦">
          Order before 2pm for same-day delivery. Free on orders over $50.
        </HeroBanner>
        <HeroBannerAccent as="h3" title="This week's deals" cta="See all deals" href="/products?sale=1" art="🏷️">
          Up to 31% off fresh, bakery and pantry favourites.
        </HeroBannerAccent>
        <SignUpPromo />
      </div>
      <div className="mt-5 max-w-[280px]">
        <PromoPanel headline="15% OFF">your first order when you sign up with your email.</PromoPanel>
      </div>

      <DocLabel className="mb-4 mt-10">
        CartLine · CartSummary (composition: quantity-stepper · surface-tile · divider · button-primary disabled)
      </DocLabel>
      <CartDemo />

      <DocLabel className="mb-4 mt-10">CartSuggestions (composition: product-grid · product-card · button-primary)</DocLabel>
      <CartSuggestions products={topSaver.slice(0, 4).map(productDto)} confirmAdd />

      <DocLabel className="mb-4 mt-10">WishlistButton (composition: button-secondary · aria-pressed), live against this browser&apos;s wishlist</DocLabel>
      <div className="max-w-[200px]">
        <WishlistButton slug={productSlug(sampleProduct)} name={sampleProduct.name} />
      </div>
    </>
  );
}

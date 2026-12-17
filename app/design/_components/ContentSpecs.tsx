import Breadcrumb from "../../components/Breadcrumb";
import BuyBar from "../../components/BuyBar";
import { SecondaryButton } from "../../components/Button";
import PageBand from "../../components/PageBand";
import PageHeader from "../../components/PageHeader";
import PerksList from "../../components/PerksList";
import Price from "../../components/Price";
import SectionHeader from "../../components/SectionHeader";
import SiteFooter from "../../components/SiteFooter";
import Stars from "../../components/Stars";
import Tabs from "../../components/Tabs";
import { samplePerks } from "../../data/samples";
import { Spec } from "./Doc";
import StepperDemo from "./StepperDemo";

/** Stepper, rating, price, perks, bands, headers and tabs. */
export default function ContentSpecs() {
  return (
    <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <Spec name="quantity-stepper · quantity-stepper-lg">
        <StepperDemo />
      </Spec>
      <Spec name="rating-stars · rating-stars-empty (sm / md)">
        <div className="flex flex-col items-center gap-2">
          <Stars rating={4} reviews={3} />
          <Stars rating={5} reviews={12} size="md" />
        </div>
      </Spec>
      <Spec name="price / price-lg">
        <div className="flex flex-col items-center gap-2">
          <Price price={12.7} />
          <Price price={26.86} oldPrice={32} size="lg" />
        </div>
      </Spec>
      <Spec name="perks-list (panel)">
        <div className="w-full">
          <PerksList perks={[{ icon: "🚚", title: "Free delivery", body: "On orders over $50." }, { icon: "🌿", title: "Fresh guarantee", body: "Refund or replace." }]} />
        </div>
      </Spec>
      <Spec name="buy-bar (fixed below sm on product detail)">
        <div className="w-full">
          <BuyBar fixed={false} summary="1 × Blood Oranges, 1kg Net" total="$12.35" />
        </div>
      </Spec>
      <div className="sm:col-span-2 lg:col-span-4">
        <Spec name="perks-list (strip, home)">
          <div className="w-full">
            <PerksList layout="strip" perks={samplePerks} />
          </div>
        </Spec>
      </div>
      <Spec name="page-band · divider · breadcrumb · breadcrumb-current">
        <PageBand className="w-full border-t border-zinc-100 px-4 py-3">
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Raw Meats", href: "/" }, { label: "Beef Mince" }]} />
        </PageBand>
      </Spec>
      <div className="sm:col-span-2 lg:col-span-4">
        <Spec name="page-header">
          <div className="w-full">
            <PageHeader
              crumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]}
              title="Shop All Products"
              action={<SecondaryButton>+ Add product</SecondaryButton>}
            >
              Fields marked <span className="text-red-600">*</span> are required.
            </PageHeader>
          </div>
        </Spec>
      </div>
      <div className="sm:col-span-2">
        <Spec name="section-header">
          <div className="w-full">
            <SectionHeader title="Related Products" linkLabel="View All" />
          </div>
        </Spec>
      </div>
      <div className="sm:col-span-2">
        <Spec name="tab / tab-active">
          <div className="w-full">
            <Tabs
              items={[
                { label: "Description", content: <p className="text-sm text-zinc-600">Panel content.</p> },
                { label: "Additional information", content: <p className="text-sm text-zinc-600">Second panel.</p> },
                { label: "Reviews (4)", content: <p className="text-sm text-zinc-600">Third panel.</p> },
              ]}
            />
          </div>
        </Spec>
      </div>
      <div className="sm:col-span-2 lg:col-span-4">
        <Spec name="site-footer">
          <div className="w-full">
            <SiteFooter store={{ phone: "(800) 332-6566", supportHours: "24/7", perks: samplePerks }} />
          </div>
        </Spec>
      </div>
    </div>
  );
}

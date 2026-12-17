import preview from "../.storybook/preview";
import { primaryButtonClass } from "../app/components/Button";
import EmptyState from "../app/components/EmptyState";
import PageHeader from "../app/components/PageHeader";
import PerksList from "../app/components/PerksList";
import SiteFooter from "../app/components/SiteFooter";
import SiteHeader from "../app/components/SiteHeader";
import UtilityPage from "../app/components/UtilityPage";
import { sampleCategories, samplePerks } from "../app/data/samples";

/** Page chrome: site header and footer, `page-header` (on a `page-band`), `perks-list` and the `UtilityPage` composite. */
const meta = preview.meta({
  title: "Layout/PageHeader",
  component: PageHeader,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  args: {
    crumbs: [{ label: "Home", href: "/" }, { label: "Shop" }],
    title: "Shop All Products",
    action: (
      <a href="#" className={primaryButtonClass}>
        + Add product
      </a>
    ),
  },
});

export const WithAction = meta.story({});
export const WithNote = meta.story({ args: { action: undefined, title: "Add product", children: "Fields marked * are required." } });
export const Header = meta.story({ render: () => <SiteHeader categories={sampleCategories} /> });
export const Footer = meta.story({ render: () => <SiteFooter store={{ phone: "(800) 332-6566", supportHours: "24/7", perks: samplePerks }} /> });
export const PerksStrip = meta.story({ parameters: { layout: "padded" }, render: () => <PerksList layout="strip" perks={samplePerks} /> });
export const Perks = meta.story({
  parameters: { layout: "padded" },
  render: () => (
    <div className="w-72">
      <PerksList perks={samplePerks} />
    </div>
  ),
});
export const Utility = meta.story({
  render: () => (
    <UtilityPage title="Your Cart">
      <EmptyState
        emoji="🛒"
        title="Your cart is empty"
        action={
          <a href="#" className={primaryButtonClass}>
            Browse products
          </a>
        }
      >
        Add something from the shop and it will wait here, even if you close the tab.
      </EmptyState>
    </UtilityPage>
  ),
});

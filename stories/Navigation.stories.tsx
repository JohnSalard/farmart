import preview from "../.storybook/preview";
import { useState } from "react";
import { fn } from "storybook/test";
import Breadcrumb from "../app/components/Breadcrumb";
import FilterChip from "../app/components/FilterChip";
import Pagination from "../app/components/Pagination";
import SectionHeader, { FilterTabs } from "../app/components/SectionHeader";
import SegmentedControl from "../app/components/SegmentedControl";
import Tabs from "../app/components/Tabs";

/** `breadcrumb`, `section-header`, `tab`, `pagination`, `segmented-control`, `filter-chip`. */
const meta = preview.meta({
  title: "Navigation/Breadcrumb",
  component: Breadcrumb,
  tags: ["autodocs"],
  args: { items: [{ label: "Home", href: "/" }, { label: "Raw Meats", href: "/products" }, { label: "Beef Mince" }] },
});

export const Default = meta.story({});
export const Section = meta.story({
  render: () => (
    <SectionHeader title="Best Seller">
      <FilterTabs tabs={["All", "Fruits & Vegetables", "Raw Meats"]} />
    </SectionHeader>
  ),
});
export const ContentTabs = meta.story({
  render: () => (
    <Tabs
      items={[
        { label: "Description", content: <p className="text-sm text-zinc-600">Panel content.</p> },
        { label: "Additional information", content: <p className="text-sm text-zinc-600">Second panel.</p> },
        { label: "Reviews (4)", content: <p className="text-sm text-zinc-600">Third panel.</p> },
      ]}
    />
  ),
});
export const Pages = meta.story({
  render: function Render() {
    const [page, setPage] = useState(2);
    return <Pagination page={page} pages={5} onChange={setPage} />;
  },
});
export const ViewSwitch = meta.story({
  render: function Render() {
    const [view, setView] = useState<"grid" | "list">("grid");
    return (
      <SegmentedControl
        label="View"
        value={view}
        onChange={setView}
        options={[
          { value: "grid", label: "▦", title: "Grid view" },
          { value: "list", label: "☰", title: "List view" },
        ]}
      />
    );
  },
});
export const Chip = meta.story({ render: () => <FilterChip label="Raw Meats" onRemove={fn()} /> });

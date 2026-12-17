import type { Metadata } from "next";
import ColorsSection from "./_components/ColorsSection";
import ComponentsSection from "./_components/ComponentsSection";
import DesignHeader from "./_components/DesignHeader";
import ElevationSection from "./_components/ElevationSection";
import FormsSection from "./_components/FormsSection";
import GapsSection from "./_components/GapsSection";
import ListsSection from "./_components/ListsSection";
import OverviewSection from "./_components/OverviewSection";
import ResponsiveSection from "./_components/ResponsiveSection";
import ShapeSection from "./_components/ShapeSection";
import TypographySection from "./_components/TypographySection";

export const metadata: Metadata = {
  title: "Design System · Farmart Grocery",
  description: "Visual reference for the Farmart DESIGN.md tokens and components",
};

/** Living style guide: every section mirrors a DESIGN.md section and renders the real components. */
export default function DesignSystemPage() {
  return (
    <div className="flex-1 bg-white text-zinc-800">
      <DesignHeader />
      <main className="mx-auto max-w-7xl px-6 py-12">
        <OverviewSection />
        <ColorsSection />
        <TypographySection />
        <ShapeSection />
        <ElevationSection />
        <ComponentsSection />
        <FormsSection />
        <ListsSection />
        <ResponsiveSection />
        <GapsSection />
      </main>
    </div>
  );
}

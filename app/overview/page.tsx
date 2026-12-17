import type { Metadata } from "next";
import Link from "next/link";
import { secondaryButtonClass } from "../components/Button";
import Container from "../components/Container";
import PageHeader from "../components/PageHeader";
import SectionHeader from "../components/SectionHeader";
import { FlowStats, LinkTable, ScreenTable } from "./_components/FlowTables";
import UiFlow from "./_components/UiFlow";

export const metadata: Metadata = {
  title: "UI Flow Overview · Farmart Grocery",
  description: "Every screen in the app and how they link to each other",
};

/** Dev tool: a React Flow map of every screen and the links between them (data in `./flow.ts`). */
export default function OverviewPage() {
  return (
    <div className="flex-1 bg-white text-zinc-800">
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "UI flow" }]}
        title="UI Flow Overview"
        action={
          <Link href="/design" className={secondaryButtonClass}>
            Design system
          </Link>
        }
      >
        Every screen (live previews of the real pages) and how users move between them. Drag to pan, scroll to zoom, toggle link kinds bottom-right.
      </PageHeader>
      <Container as="main" className="flex flex-col gap-12 py-10">
        <FlowStats />
        <UiFlow />
        <section>
          <SectionHeader title="Screens" />
          <ScreenTable />
        </section>
        <section>
          <SectionHeader title="All links" />
          <LinkTable />
        </section>
      </Container>
    </div>
  );
}

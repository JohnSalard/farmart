import type { Metadata } from "next";
import Link from "next/link";
import { secondaryButtonClass } from "../components/Button";
import Container from "../components/Container";
import PageHeader from "../components/PageHeader";
import ApiReference from "./_components/ApiReference";

export const metadata: Metadata = {
  title: "API Spec · Farmart Grocery",
  description: "Proposed OpenAPI 3.1 contract for the backend the storefront would need",
};

const SPEC_URL = "/docs/openapi.json";

/** Dev tool: the proposed API, rendered from `./openapi.ts` (served raw at `/docs/openapi.json`). */
export default function DocsPage() {
  return (
    <div className="flex-1 bg-white text-zinc-800">
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "API spec" }]}
        title="API Spec"
        action={
          <a href={SPEC_URL} download="farmart-openapi.json" className={secondaryButtonClass}>
            Download openapi.json
          </a>
        }
      >
        A proposed OpenAPI 3.1 contract for every page in the storefront. The demo has no backend, so requests are
        disabled here. See also the <Link href="/overview" className="text-sky-700 underline-offset-4 hover:underline">UI flow map</Link>.
      </PageHeader>
      <Container as="main" className="py-6">
        <ApiReference url={SPEC_URL} />
      </Container>
    </div>
  );
}

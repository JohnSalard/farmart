import Container from "./Container";
import PageHeader from "./PageHeader";

/**
 * The body of a shopper's own page (cart, wishlist, account, recently viewed): a `page-header` with the
 * Home › title breadcrumb, then one section for its content (a session view backed by the API, which shows an
 * `empty-state` when there's nothing yet). Pages wrap it in `PageShell`; it doesn't include the shell itself, so
 * Storybook can render it without the server-only data `PageShell` loads.
 */
export default function UtilityPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <PageHeader crumbs={[{ label: "Home", href: "/" }, { label: title }]} title={title} />
      <Container as="section" className="py-12">
        {children}
      </Container>
    </>
  );
}

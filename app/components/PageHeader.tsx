import Breadcrumb from "./Breadcrumb";
import PageBand from "./PageBand";

/**
 * `page-header` from DESIGN.md: the `page-band` that opens every inner page,
 * holding a `breadcrumb`, a `heading-page` title, an optional muted note and
 * an optional action (such as a `button-primary`) on the right.
 */
export default function PageHeader({
  crumbs,
  title,
  children,
  action,
}: {
  crumbs: { label: string; href?: string }[];
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <PageBand>
      <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-6 py-6">
        <div>
          <Breadcrumb items={crumbs} />
          <h1 className="mt-3 text-2xl font-bold leading-tight text-zinc-900">{title}</h1>
          {children && <p className="mt-1 text-sm text-zinc-500">{children}</p>}
        </div>
        {action}
      </div>
    </PageBand>
  );
}

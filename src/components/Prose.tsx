import PageHeader from "./PageHeader";

/** Shared layout for the long-form text pages (privacy, terms). */
export default function ProsePage({
  title,
  intro,
  updated,
  path,
  children,
}: {
  title: string;
  intro: string;
  updated?: string;
  /** Address of the page, for the breadcrumb trail */
  path: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <PageHeader trail={[{ name: title, href: path }]} title={title} lead={intro}>
        {updated && <p className="mt-4 text-[0.95rem] text-ink-faint">Last updated {updated}</p>}
      </PageHeader>
      <div className="container-page py-10 md:py-14">
        <div className="prose-cozy">{children}</div>
      </div>
    </>
  );
}

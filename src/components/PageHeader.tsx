import Breadcrumbs, { type Crumb } from "./Breadcrumbs";

/** The standard top of an inner page: trail, small label, heading and one lead paragraph. */
export default function PageHeader({
  trail,
  eyebrow,
  title,
  lead,
  icon,
  children,
}: {
  trail: Crumb[];
  eyebrow?: string;
  title: string;
  lead?: React.ReactNode;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="container-page pb-10 pt-8 md:pb-12 md:pt-10">
        <Breadcrumbs trail={trail} />
        <div className="mt-7 max-w-3xl">
          {icon && (
            <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-tint text-link">
              {icon}
            </span>
          )}
          {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
          <h1 className="mb-4 text-[2.1rem] leading-[1.12] md:text-5xl">{title}</h1>
          {lead && <p className="text-lg text-ink-soft md:text-xl">{lead}</p>}
          {children}
        </div>
      </div>
    </header>
  );
}

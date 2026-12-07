/** Shared layout for the long-form text pages (how we work, privacy, terms). */
export default function ProsePage({
  title,
  intro,
  updated,
  children,
}: {
  title: string;
  intro: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <header className="max-w-3xl mb-8">
        <h1 className="text-4xl mb-4">{title}</h1>
        <p className="text-xl text-ink-soft">{intro}</p>
        {updated && <p className="mt-3 text-base text-ink-faint">Last updated {updated}</p>}
      </header>
      <div className="prose-cozy">{children}</div>
    </div>
  );
}

import { List } from "lucide-react";

export type TocItem = { id: string; text: string };

function Items({ items }: { items: TocItem[] }) {
  return (
    <ol className="space-y-0.5 text-[0.95rem]">
      {items.map((h) => (
        <li key={h.id}>
          <a
            href={`#${h.id}`}
            className="block rounded-md px-2.5 py-1.5 text-ink-soft hover:bg-sunk hover:text-ink"
          >
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Folded away above the text on small screens. */
export function TableOfContentsMobile({ items }: { items: TocItem[] }) {
  return (
    <details className="card no-print group lg:hidden">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2.5 px-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
        <List aria-hidden className="h-4 w-4 text-link" />
        On this page
        <span aria-hidden className="ml-auto text-ink-faint transition-transform group-open:rotate-180">
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </summary>
      <nav aria-label="On this page" className="border-t border-line p-2">
        <Items items={items} />
      </nav>
    </details>
  );
}

/** Stays in view beside the text on wide screens. */
export function TableOfContentsDesktop({ items }: { items: TocItem[] }) {
  return (
    <nav aria-label="On this page" className="no-print hidden lg:block">
      <p className="eyebrow mb-2 px-2.5">On this page</p>
      <Items items={items} />
    </nav>
  );
}

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { site } from "@/lib/site";
import JsonLd from "./JsonLd";

export type Crumb = { name: string; href: string };

/** The trail from the home page to this page, for readers and for search engines. */
export default function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const all = [{ name: "Home", href: "/" }, ...trail];
  return (
    <nav aria-label="Breadcrumb" className="no-print text-[0.9rem] text-ink-faint">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.name,
            item: `${site.url}${c.href}`,
          })),
        }}
      />
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {all.map((c, i) => {
          const last = i === all.length - 1;
          return (
            <li key={c.href} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight aria-hidden className="h-3.5 w-3.5" />}
              {last ? (
                <span aria-current="page" className="text-ink-soft line-clamp-1 max-w-[16rem]">
                  {c.name}
                </span>
              ) : (
                <Link href={c.href} className="hover:text-ink underline-offset-4 hover:underline">
                  {c.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const navLinks = [
  { href: "/research", label: "Research", match: ["/research", "/articles", "/topics"] },
  { href: "/weekly", label: "This week", match: ["/weekly"] },
  { href: "/workouts", label: "Workouts", match: ["/workouts"] },
  { href: "/glossary", label: "Glossary", match: ["/glossary"] },
  { href: "/about", label: "About", match: ["/about"] },
];

const base = "rounded-full px-3 py-1 font-semibold transition";

/** Plain links, shown while the page address isn't known yet. */
export function SiteNavFallback() {
  return (
    <>
      {navLinks.map((l) => (
        <Link key={l.href} href={l.href} className={`${base} text-ink-soft hover:text-ink`}>
          {l.label}
        </Link>
      ))}
    </>
  );
}

export default function SiteNav() {
  const pathname = usePathname();
  return (
    <>
      {navLinks.map((l) => {
        const active = l.match.some((m) => pathname === m || pathname.startsWith(m + "/"));
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`${base} ${active ? "bg-rose-soft text-ink" : "text-ink-soft hover:text-ink"}`}
          >
            {l.label}
          </Link>
        );
      })}
    </>
  );
}

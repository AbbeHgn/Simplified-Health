"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Bookmark, ChevronDown, Menu, Search, X } from "lucide-react";
import type { TopicIconName } from "@/content/topics";
import Logo from "./ui/Logo";
import TopicIcon from "./ui/TopicIcon";

export type HeaderTopic = { slug: string; name: string; icon: TopicIconName; count: number };

const links = [
  { href: "/research", label: "Research", match: ["/research", "/articles"] },
  { href: "/weekly", label: "This week", match: ["/weekly"] },
  { href: "/workouts", label: "Workouts", match: ["/workouts"] },
  { href: "/tools", label: "Tools", match: ["/tools"] },
  { href: "/how-we-work", label: "Methodology", match: ["/how-we-work"] },
  { href: "/about", label: "About", match: ["/about"] },
];

const isActive = (pathname: string, match: string[]) =>
  match.some((m) => pathname === m || pathname.startsWith(m + "/"));

const linkClass = (active: boolean) =>
  `whitespace-nowrap rounded-md px-2.5 py-2 text-[0.95rem] font-medium transition-colors xl:px-2 ${
    active ? "text-ink bg-sunk" : "text-ink-soft hover:text-ink hover:bg-sunk/70"
  }`;

/** Shown for a moment while the page address is not known yet. Same size, so nothing jumps. */
export function SiteHeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/" aria-label="Simplified Health, home" className="inline-flex h-11 shrink-0 items-center rounded-md">
          <Logo />
        </Link>
      </div>
    </header>
  );
}

function HeaderInner({ pathname, topics }: { pathname: string; topics: HeaderTopic[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const topicsRef = useRef<HTMLDivElement>(null);
  const topicsButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const topicsId = useId();

  // Escape closes whatever is open; a click outside closes the topics list.
  useEffect(() => {
    if (!menuOpen && !topicsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Put the keyboard back on the button that opened the list, so it is not lost in a hidden one.
        if (topicsOpen) topicsButton.current?.focus();
        else if (menuOpen) menuButton.current?.focus();
        setMenuOpen(false);
        setTopicsOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (topicsRef.current && !topicsRef.current.contains(e.target as Node)) setTopicsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [menuOpen, topicsOpen]);

  const topicsActive = pathname.startsWith("/topics");

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-2 sm:gap-4">
        <Link href="/" aria-label="Simplified Health, home" className="inline-flex h-11 shrink-0 items-center rounded-md">
          <Logo />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden items-center lg:flex">
          <Link
            href={links[0].href}
            aria-current={isActive(pathname, links[0].match) ? "page" : undefined}
            className={linkClass(isActive(pathname, links[0].match))}
          >
            {links[0].label}
          </Link>
          <div
            className="relative"
            ref={topicsRef}
            // Tabbing past the last topic closes the list, so it does not stay open over the page.
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setTopicsOpen(false);
            }}
          >
            <button
              ref={topicsButton}
              type="button"
              aria-expanded={topicsOpen}
              aria-controls={topicsId}
              onClick={() => setTopicsOpen((v) => !v)}
              className={`${linkClass(topicsActive)} inline-flex items-center gap-1`}
            >
              Topics
              <ChevronDown aria-hidden className={`h-4 w-4 transition-transform ${topicsOpen ? "rotate-180" : ""}`} />
            </button>
            <div
              id={topicsId}
              hidden={!topicsOpen}
              className="card absolute left-0 top-full mt-2 w-72 p-2 shadow-[var(--shadow-lift)]"
            >
              <ul>
                {topics.map((t) => (
                  <li key={t.slug}>
                    <Link
                      href={`/topics/${t.slug}`}
                      className="flex items-center gap-3 rounded-md px-3 py-2 text-[0.95rem] text-ink hover:bg-sunk"
                    >
                      <span className="text-link">
                        <TopicIcon name={t.icon} className="h-[1.15rem] w-[1.15rem]" />
                      </span>
                      <span className="flex-1">{t.name}</span>
                      <span className="text-[0.8rem] text-ink-faint">{t.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {links.slice(1).map((l) => {
            const active = isActive(pathname, l.match);
            return (
              <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined} className={linkClass(active)}>
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/research"
            aria-label="Search the research"
            className="hidden h-11 w-11 items-center justify-center rounded-md text-ink-soft hover:bg-sunk hover:text-ink min-[360px]:inline-flex"
          >
            <Search aria-hidden className="h-5 w-5" />
          </Link>
          <Link
            href="/saved"
            aria-label="Saved summaries"
            className="hidden h-11 w-11 items-center justify-center rounded-md text-ink-soft hover:bg-sunk hover:text-ink min-[420px]:inline-flex"
          >
            <Bookmark aria-hidden className="h-5 w-5" />
          </Link>
          <Link href="/workouts/plan-finder" className="btn btn-primary ml-2 hidden whitespace-nowrap sm:inline-flex lg:hidden xl:inline-flex">
            Find my workout
          </Link>
          <button
            ref={menuButton}
            type="button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-ink hover:bg-sunk lg:hidden"
          >
            {menuOpen ? <X aria-hidden className="h-6 w-6" /> : <Menu aria-hidden className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div id={menuId} hidden={!menuOpen} className="border-t border-line bg-canvas lg:hidden">
        <nav aria-label="Main, mobile" className="container-page max-h-[calc(100dvh-4rem)] overflow-y-auto py-4">
          <ul className="grid gap-1">
            {links.map((l) => {
              const active = isActive(pathname, l.match);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-md px-3 py-3 text-lg font-medium ${active ? "bg-sunk text-ink" : "text-ink"}`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/saved"
                aria-current={pathname === "/saved" ? "page" : undefined}
                className={`flex items-center gap-2 rounded-md px-3 py-3 text-lg font-medium ${
                  pathname === "/saved" ? "bg-sunk text-ink" : "text-ink"
                }`}
              >
                <Bookmark aria-hidden className="h-5 w-5 text-ink-soft" />
                Saved summaries
              </Link>
            </li>
          </ul>
          <p className="eyebrow mt-5 mb-2 px-3">Topics</p>
          <ul className="grid gap-1 sm:grid-cols-2">
            {topics.map((t) => (
              <li key={t.slug}>
                <Link href={`/topics/${t.slug}`} className="flex items-center gap-3 rounded-md px-3 py-3 text-ink hover:bg-sunk">
                  <span className="text-link">
                    <TopicIcon name={t.icon} />
                  </span>
                  <span className="flex-1">{t.name}</span>
                  <span className="text-[0.85rem] text-ink-faint">{t.count}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/workouts/plan-finder" className="btn btn-primary mt-5 w-full sm:hidden">
            Find my workout
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default function SiteHeader({ topics }: { topics: HeaderTopic[] }) {
  const pathname = usePathname();
  // Keyed by the address, so menus close by themselves when you go to another page.
  return <HeaderInner key={pathname} pathname={pathname} topics={topics} />;
}

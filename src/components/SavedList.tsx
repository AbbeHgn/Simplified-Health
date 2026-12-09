"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Bookmark, X } from "lucide-react";
import { getSaved, getSavedOnServer, removeSaved, subscribeSaved } from "@/lib/saved";

export default function SavedList() {
  const saved = useSyncExternalStore(subscribeSaved, getSaved, getSavedOnServer);

  if (saved.length === 0) {
    return (
      <div className="card max-w-2xl p-8 text-center">
        <span className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-tint text-link">
          <Bookmark aria-hidden className="h-6 w-6" />
        </span>
        <h2 className="mb-2 text-xl">Nothing saved yet</h2>
        <p className="mb-6 text-ink-soft">
          Press Save on any summary and it will be listed here, on this device.
        </p>
        <Link href="/research" className="btn btn-primary">
          Explore the research
        </Link>
      </div>
    );
  }

  return (
    <ul className="max-w-3xl space-y-3">
      {saved.map((item) => (
        <li key={item.slug} className="card flex items-start gap-4 p-5">
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-[0.85rem] font-semibold text-link">{item.topic}</p>
            <Link href={`/articles/${item.slug}`} className="font-serif text-[1.2rem] font-semibold leading-snug text-ink hover:text-link">
              {item.title}
            </Link>
          </div>
          <button
            type="button"
            onClick={() => removeSaved(item.slug)}
            aria-label={`Remove "${item.title}" from saved`}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-faint hover:bg-sunk hover:text-ink"
          >
            <X aria-hidden className="h-5 w-5" />
          </button>
        </li>
      ))}
    </ul>
  );
}

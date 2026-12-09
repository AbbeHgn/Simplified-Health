"use client";

/**
 * Saved summaries, kept in this browser only (localStorage). Nothing is sent
 * to a server, and there is no account.
 */
export type SavedItem = { slug: string; title: string; topic: string; savedAt: string };

const KEY = "simplified-health:saved:v1";
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedList: SavedItem[] = [];
const EMPTY: SavedItem[] = [];

function read(): SavedItem[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cachedRaw) return cachedList;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedList = Array.isArray(parsed)
      ? parsed.filter((x): x is SavedItem => typeof x?.slug === "string" && typeof x?.title === "string")
      : [];
  } catch {
    cachedList = [];
  }
  return cachedList;
}

/** Returns false when the browser would not store the list (storage blocked or full). */
function write(list: SavedItem[]): boolean {
  let stored = true;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    stored = false;
  }
  listeners.forEach((l) => l());
  return stored;
}

export function subscribeSaved(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const getSaved = (): SavedItem[] => read();
export const getSavedOnServer = (): SavedItem[] => EMPTY;

/** Saves or removes a summary. Returns false when the browser refused to store it. */
export function toggleSaved(item: Omit<SavedItem, "savedAt">): boolean {
  const list = read();
  return write(
    list.some((x) => x.slug === item.slug)
      ? list.filter((x) => x.slug !== item.slug)
      : [{ ...item, savedAt: new Date().toISOString() }, ...list],
  );
}

export function removeSaved(slug: string): boolean {
  return write(read().filter((x) => x.slug !== slug));
}

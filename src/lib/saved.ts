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

function write(list: SavedItem[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage is full or blocked: saving quietly does nothing */
  }
  listeners.forEach((l) => l());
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

export function toggleSaved(item: Omit<SavedItem, "savedAt">): void {
  const list = read();
  write(
    list.some((x) => x.slug === item.slug)
      ? list.filter((x) => x.slug !== item.slug)
      : [{ ...item, savedAt: new Date().toISOString() }, ...list],
  );
}

export function removeSaved(slug: string): void {
  write(read().filter((x) => x.slug !== slug));
}

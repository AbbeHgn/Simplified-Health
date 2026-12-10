"use client";

import { useState, useSyncExternalStore } from "react";
import { noFilters, parseFilters, sameFilters, serialiseFilters, type Filters } from "@/lib/research-filter";

/**
 * Keeps the library's filters and the page address in step.
 *
 * The filters are the truth while someone is on the page. The address follows
 * a moment later (so typing does not rewrite it on every key), and is read
 * again whenever the visitor arrives, goes back or forward, or follows a link
 * to another filtered view. The first render uses no filters, which is what
 * the server sent, so the page does not jump for people without JavaScript.
 */

const WRITE_DELAY_MS = 250;

export type FilterStore = {
  subscribe: (listener: () => void) => () => void;
  get: () => Filters;
  set: (next: Filters) => void;
  /** Read the address again, for example after a link changed it. */
  sync: () => void;
};

export function createFilterStore(topics: readonly string[], path: string): FilterStore {
  let state: Filters = noFilters;
  /** The address text this store last wrote or read. An address that still says this is not news. */
  let known = "";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((listener) => listener());

  const sync = () => {
    if (window.location.pathname !== path) return;
    const search = window.location.search;
    if (search === known) return;
    known = search;
    const next = parseFilters(search, topics);
    if (!sameFilters(next, state)) {
      state = next;
      emit();
    }
  };

  const write = () => {
    timer = undefined;
    // The visitor may have left the page while the timer ran.
    if (window.location.pathname !== path) return;
    const search = serialiseFilters(state);
    if (search === window.location.search) return;
    known = search;
    window.history.replaceState(null, "", `${path}${search}${window.location.hash}`);
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      window.addEventListener("popstate", sync);
      sync();
      return () => {
        listeners.delete(listener);
        window.removeEventListener("popstate", sync);
        if (listeners.size === 0 && timer !== undefined) {
          clearTimeout(timer);
          timer = undefined;
        }
      };
    },
    get: () => state,
    set(next) {
      if (sameFilters(next, state)) return;
      state = next;
      emit();
      if (timer !== undefined) clearTimeout(timer);
      timer = setTimeout(write, WRITE_DELAY_MS);
    },
    sync,
  };
}

const serverFilters = () => noFilters;

export function useLibraryFilters(topics: readonly string[], path: string) {
  const [store] = useState(() => createFilterStore(topics, path));
  const filters = useSyncExternalStore(store.subscribe, store.get, serverFilters);
  return { filters, setFilters: store.set, sync: store.sync };
}

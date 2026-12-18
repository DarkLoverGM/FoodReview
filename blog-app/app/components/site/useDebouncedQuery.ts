"use client";
import { useEffect, useState } from "react";
import { useTasteStore } from "@/app/store/useTasteStore";

const normalize = (q: string) => q.trim().toLowerCase();

/**
 * The header search text, normalized and debounced.
 * Subscribes to the store outside React render, so typing does NOT re-render the caller on
 * every keystroke — only once the user pauses (or clears the box, which applies immediately).
 * `enabled = false` skips the subscription entirely (callers that don't filter by search).
 * Whitespace/case-only edits never produce a new value, so they don't reset the feed either.
 */
export function useDebouncedQuery(enabled = true, delayMs = 300) {
  const [query, setQuery] = useState(() => normalize(useTasteStore.getState().query));

  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = useTasteStore.subscribe((state, prev) => {
      if (state.query === prev.query) return;
      clearTimeout(timer);
      const next = normalize(state.query);
      if (!next) setQuery(""); // clearing should feel instant
      else timer = setTimeout(() => setQuery(next), delayMs);
    });
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [enabled, delayMs]);

  return query;
}

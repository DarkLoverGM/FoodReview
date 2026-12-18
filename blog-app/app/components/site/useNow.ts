"use client";
import { useSyncExternalStore } from "react";
import { slotForHour, type MealSlot } from "@/app/interface/Review";

// One shared 1-second ticker for every clock consumer. The server snapshot is `null`, so the time
// is never read during prerender/hydration (the static shell stays deterministic) and appears
// right after the page hydrates.
const listeners = new Set<() => void>();
let now = 0;
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

const getNow = () => now || (now = Date.now());
const getServer = () => null;

/** Current timestamp (ms), updated every second; `null` on the server and during hydration. */
export function useNow(): number | null {
  return useSyncExternalStore(subscribe, getNow, getServer);
}

/**
 * Current meal slot. Only re-renders when the slot changes (not every second).
 * `undefined` = not known yet (server / hydration), `null` = outside every slot (23:00–5:59).
 */
export function useCurrentSlot(): MealSlot | null | undefined {
  return useSyncExternalStore(
    subscribe,
    () => slotForHour(new Date(getNow()).getHours()),
    () => undefined,
  );
}

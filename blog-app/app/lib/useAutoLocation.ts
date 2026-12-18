"use client";
import type { Area } from "@/app/interface/Review";
import { detectAreaFromBrowserAgent, nearestAreaFromCoords } from "./geo";

export type GpsResult =
  | { ok: true; area: Area }
  | { ok: false; reason: "unsupported" | "denied" | "outside" | "failed" };

/** Prompts (or reads, if already granted) browser Geolocation API and maps coordinates to Vietnam's 34 provinces/cities. */
export function detectLocationByGps(): Promise<GpsResult> {
  if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
    return Promise.resolve({ ok: false, reason: "unsupported" });
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const area = nearestAreaFromCoords(pos.coords.latitude, pos.coords.longitude);
        if (area) resolve({ ok: true, area });
        else resolve({ ok: false, reason: "outside" });
      },
      (err) => {
        resolve({ ok: false, reason: err.code === err.PERMISSION_DENIED ? "denied" : "failed" });
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 5 * 60_000 },
    );
  });
}

/**
 * Silent auto-detection run on page entry (never opens a browser permission prompt):
 *  1. If geolocation permission is already granted -> use real GPS coordinates.
 *  2. Else check server/CDN geo headers via GET /api/location.
 *  3. Else fall back to browser timezone/agent hint (e.g. Asia/Ho_Chi_Minh -> hochiminh).
 */
export async function detectLocationSilently(): Promise<{ area: Area; source: "gps" | "header" | "agent" } | null> {
  try {
    if (typeof navigator !== "undefined" && navigator.permissions?.query) {
      const status = await navigator.permissions.query({ name: "geolocation" });
      if (status.state === "granted") {
        const gps = await detectLocationByGps();
        if (gps.ok) return { area: gps.area, source: "gps" };
      }
    }
  } catch {
    // Permissions API not supported for geolocation in some browsers; continue to header/agent fallback
  }

  try {
    const res = await fetch("/api/location", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { area?: Area | null };
      if (data.area) return { area: data.area, source: "header" };
    }
  } catch {
    // Ignore transient network failures
  }

  const agentArea = detectAreaFromBrowserAgent();
  if (agentArea) return { area: agentArea, source: "agent" };
  return null;
}

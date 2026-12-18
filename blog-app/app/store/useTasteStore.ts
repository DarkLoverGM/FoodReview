"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AREAS, type Area, type MealSlot } from "@/app/interface/Review";
import type { ReactionKind, SessionResponse, SessionState, SessionUser } from "@/app/interface/Session";
import { logout as logoutAction } from "@/app/actions/auth";
import { getQueryClient } from "@/app/lib/query-client";
import { notificationsQuery, sessionQuery } from "@/app/lib/queries";
import { disablePush } from "@/app/lib/push";

// Client state: the signed-in user and their likes / saved bites / follows / ... plus UI filters.
// Signed in: the lists come from the API (GET /api/session, loaded with TanStack Query in
// StoreHydrator and applied here); saving a change is a TanStack mutation (app/lib/useReaction.ts)
// that updates these lists optimistically. Other tabs re-sync through the `session:changed` socket event.
// Guest: the lists live in localStorage only. `skipHydration` + <StoreHydrator /> avoids SSR mismatches.

export type ListKey = keyof SessionState;

export const LIST_OF: Record<ReactionKind, ListKey> = {
  like: "liked",
  save: "saved",
  visit: "visited",
  follow: "following",
  helpful: "helpful",
};

interface TasteState extends SessionState {
  /** null = guest; undefined = not loaded yet */
  user: SessionUser | null | undefined;
  /** Notification ids the user has seen (header bell). Persisted. */
  seenNotifications: string[];
  /** Header search text; filters the feed. Not persisted. */
  query: string;
  /** Header location picker: filters the feed to one province/city. Persisted. */
  location: Area | "all";
  /** "auto" = auto-detect on visit (GPS if granted, else request/agent); "manual" = user picked explicitly. */
  locationMode: "auto" | "manual";
  /** Feed time filter. "now" follows the clock (current meal slot). Not persisted. */
  timeSlot: MealSlot | "all" | "now";
  /** Live per-slug like counts from mutations / socket events. Not persisted. */
  likeCounts: Record<string, number>;
  /** Live per-slug comment counts from new comments / socket events. Not persisted. */
  commentCounts: Record<string, number>;
  /** Live per-slug average ratings recalculated from community reviews / socket events. Not persisted. */
  ratings: Record<string, number>;
  /** Applies GET /api/session (StoreHydrator calls it whenever the session query changes). */
  applySession: (data: SessionResponse) => void;
  logout: () => Promise<void>;
  /** Local state only (useReaction saves it for signed-in users). */
  setReaction: (kind: ReactionKind, target: string, active: boolean) => void;
  setLikeCount: (slug: string, count: number) => void;
  clearLikeCount: (slug: string) => void;
  setCommentCount: (slug: string, count: number) => void;
  setRating: (slug: string, rating: number) => void;
  markNotificationsSeen: (ids: string[]) => void;
  setQuery: (q: string) => void;
  setLocation: (location: Area | "all", mode?: "auto" | "manual") => void;
  setTimeSlot: (timeSlot: MealSlot | "all" | "now") => void;
}

const EMPTY_LISTS: SessionState = { liked: [], saved: [], visited: [], following: [], helpful: [] };

export const useTasteStore = create<TasteState>()(
  persist(
    (set) => ({
      ...EMPTY_LISTS,
      user: undefined,
      seenNotifications: [],
      query: "",
      location: "all",
      locationMode: "auto",
      timeSlot: "now",
      likeCounts: {},
      commentCounts: {},
      ratings: {},

      // Signed in: the API is the source of truth for the lists
      applySession: (data) => set(data.user ? { user: data.user, ...data.state } : { user: null }),

      logout: async () => {
        await disablePush(); // needs the session cookie, so before it's cleared
        await logoutAction();
        set({ user: null, ...EMPTY_LISTS });
        const queryClient = getQueryClient();
        queryClient.setQueryData<SessionResponse>(sessionQuery.queryKey, { user: null });
        queryClient.removeQueries({ queryKey: notificationsQuery.queryKey });
      },

      setReaction: (kind, target, active) => {
        const key = LIST_OF[kind];
        set((s) => {
          if (s[key].includes(target) === active) return {};
          return { [key]: active ? [...s[key], target] : s[key].filter((x) => x !== target) } as Partial<TasteState>;
        });
      },

      setLikeCount: (slug, count) =>
        set((s) => (s.likeCounts[slug] === count ? {} : { likeCounts: { ...s.likeCounts, [slug]: Math.max(0, count) } })),

      clearLikeCount: (slug) =>
        set((s) => {
          if (!(slug in s.likeCounts)) return {};
          const next = { ...s.likeCounts };
          delete next[slug];
          return { likeCounts: next };
        }),

      setCommentCount: (slug, count) =>
        set((s) => (s.commentCounts[slug] === count ? {} : { commentCounts: { ...s.commentCounts, [slug]: Math.max(0, count) } })),

      setRating: (slug, rating) =>
        set((s) => (s.ratings[slug] === rating ? {} : { ratings: { ...s.ratings, [slug]: Math.min(5, Math.max(1, rating)) } })),

      markNotificationsSeen: (ids) => set((s) => ({ seenNotifications: [...new Set([...s.seenNotifications, ...ids])] })),
      setQuery: (query) => set({ query }),
      setLocation: (location, mode = "manual") => set({ location, locationMode: mode }),
      setTimeSlot: (timeSlot) => set({ timeSlot }),
    }),
    {
      name: "tastewave",
      skipHydration: true,
      // Only a guest's lists are kept in localStorage; a signed-in user's come from the API
      partialize: ({ user, liked, saved, following, visited, helpful, seenNotifications, location, locationMode }) =>
        user
          ? { seenNotifications, location, locationMode }
          : { liked, saved, following, visited, helpful, seenNotifications, location, locationMode },
      // Drop stored locations that no longer exist (map legacy pre-2025 HCMC districts -> "hochiminh").
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<TasteState>;
        const raw = p.location as string | undefined;
        const legacyHcmc = ["district1", "district3", "district5", "thaodien"];
        const location: Area | "all" = !raw
          ? "all"
          : raw === "all" || (AREAS as readonly string[]).includes(raw)
            ? (raw as Area | "all")
            : legacyHcmc.includes(raw)
              ? "hochiminh"
              : "all";
        const locationMode: "auto" | "manual" = p.locationMode === "manual" ? "manual" : "auto";
        return { ...current, ...p, location, locationMode };
      },
    },
  ),
);

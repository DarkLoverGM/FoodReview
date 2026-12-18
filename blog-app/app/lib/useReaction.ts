"use client";
import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { setReaction } from "@/app/actions/interactions";
import type { ReviewComment } from "@/app/interface/Review";
import type { ReactionKind } from "@/app/interface/Session";
import { LIST_OF, useTasteStore } from "@/app/store/useTasteStore";
import { sessionQuery, updateCommentHelpful, updateFeedReview, type FeedPage } from "./queries";

class ReactionError extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

/**
 * Live like count for a review across ReviewCard, QuickView, ReviewHeader, and TrendingSpots.
 *  - Signed-in users: likes are persisted in DB (included in `baseCount`), updated via `likeCounts` overrides / socket.
 *  - Guests (`user === null`): likes live only in localStorage, so add +1 locally on top of the latest known base.
 */
export function useReviewLikes(slug: string, baseCount: number): number {
  const user = useTasteStore((s) => s.user);
  const liked = useTasteStore((s) => s.liked.includes(slug));
  const override = useTasteStore((s) => s.likeCounts[slug]);
  const base = override ?? baseCount;
  return user === null ? base + (liked ? 1 : 0) : base;
}

/** Live comment count for a review across ReviewCard, QuickView, and Discussion. */
export function useReviewComments(slug: string, baseCount: number): number {
  const override = useTasteStore((s) => s.commentCounts[slug]);
  return override ?? baseCount;
}

/** Live average star rating for a review across ReviewHeader, QuickView, ReviewCard, and TopRated. */
export function useReviewRating(slug: string, baseRating: number): number {
  const override = useTasteStore((s) => s.ratings[slug]);
  return override ?? baseRating;
}

/**
 * Like / save / follow / "ate here" / helpful for one target, as a TanStack mutation.
 *  - Optimistic: the store list changes on click; guests stop there (kept in localStorage). A click
 *    before the session has loaded waits for it, so it isn't mistaken for a guest's.
 *  - `scope`: clicks on the same target are sent one after another, never in parallel, and each one
 *    sends the wanted state, so a burst of clicks ends in the state of the last click.
 *  - Failure: the session is reloaded from the API (the truth), or the user is signed out on a 401.
 */
export function useReaction(kind: ReactionKind, target: string, baseCount?: number) {
  const queryClient = useQueryClient();
  const active = useTasteStore((s) => s[LIST_OF[kind]].includes(target));
  const mutationKey = ["reaction", kind, target];

  const applyHelpfulOptimistic = (want: boolean) => {
    if (kind !== "helpful") return;
    queryClient.setQueriesData<ReviewComment[]>({ queryKey: ["comments"] }, (cur) =>
      updateCommentHelpful(cur, target, (n) => n + (want ? 1 : -1)),
    );
  };

  const applyLikeOptimistic = (want: boolean) => {
    if (kind !== "like") return;
    const store = useTasteStore.getState();
    const current = store.likeCounts[target] ?? baseCount;
    if (current !== undefined) {
      store.setLikeCount(target, Math.max(0, current + (want ? 1 : -1)));
    }
    queryClient.setQueriesData<InfiniteData<FeedPage>>({ queryKey: ["feed"] }, (cur) =>
      updateFeedReview(cur, target, { likes: (n) => n + (want ? 1 : -1) }),
    );
  };

  const mutation = useMutation({
    mutationKey,
    scope: { id: `reaction:${kind}:${target}` },
    mutationFn: async (want: boolean) => {
      const res = await setReaction(kind, target, want);
      if (!res.ok) throw new ReactionError(res.error);
      return res;
    },
    retry: (count, err) => count < 2 && err instanceof ReactionError && err.code === "unknown",
    onSuccess: (res) => {
      // Only the last click of a burst decides what is shown
      if (queryClient.isMutating({ mutationKey }) <= 1) {
        useTasteStore.getState().setReaction(kind, target, res.active);
        if (kind === "helpful" && res.count !== undefined) {
          queryClient.setQueriesData<ReviewComment[]>({ queryKey: ["comments"] }, (cur) =>
            updateCommentHelpful(cur, target, res.count!),
          );
        }
        if (kind === "like" && res.count !== undefined) {
          useTasteStore.getState().setLikeCount(target, res.count);
          queryClient.setQueriesData<InfiniteData<FeedPage>>({ queryKey: ["feed"] }, (cur) =>
            updateFeedReview(cur, target, { likes: res.count! }),
          );
        }
      }
    },
    onError: (err) => {
      if (kind === "helpful") void queryClient.invalidateQueries({ queryKey: ["comments"] });
      if (kind === "like") {
        useTasteStore.getState().clearLikeCount(target);
        void queryClient.invalidateQueries({ queryKey: ["feed"] });
      }
      if (err instanceof ReactionError && err.code === "auth") {
        useTasteStore.setState({ user: null });
        return;
      }
      void queryClient.invalidateQueries({ queryKey: sessionQuery.queryKey });
    },
  });

  const toggle = () => {
    const store = useTasteStore.getState();
    const want = !store[LIST_OF[kind]].includes(target);
    store.setReaction(kind, target, want);
    applyHelpfulOptimistic(want);
    if (store.user) {
      applyLikeOptimistic(want);
      return mutation.mutate(want);
    }
    if (store.user === null) return; // guest: kept locally (useReviewLikes adds +1 when liked)
    // Session still loading (click right after the page opened): wait for it instead of dropping the click
    applyLikeOptimistic(want);
    void queryClient.ensureQueryData(sessionQuery).then((session) => {
      if (!session.user) {
        if (kind === "like") {
          useTasteStore.getState().clearLikeCount(target);
          queryClient.setQueriesData<InfiniteData<FeedPage>>({ queryKey: ["feed"] }, (cur) =>
            updateFeedReview(cur, target, { likes: (n) => n + (want ? -1 : 1) }),
          );
        }
        return;
      }
      const was = session.state[LIST_OF[kind]].includes(target);
      useTasteStore.getState().applySession(session); // so the optimistic state below isn't overwritten later
      useTasteStore.getState().setReaction(kind, target, want);
      if (was === want) {
        // Optimistic bump above assumed it flipped, undo it if server already had `want`
        applyHelpfulOptimistic(!want);
        applyLikeOptimistic(!want);
      }
      mutation.mutate(want);
    });
  };

  return { active, toggle, pending: mutation.isPending };
}

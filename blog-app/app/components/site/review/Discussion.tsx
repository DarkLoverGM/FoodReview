"use client";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowTurnBackwardIcon, Camera01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import type { ReviewComment } from "@/app/interface/Review";
import Avatar from "../Avatar";
import ReviewForm, { type ReviewDraft } from "./ReviewForm";
import { useI18n } from "@/app/i18n/client";
import { useTasteStore } from "@/app/store/useTasteStore";
import { postComment, type ActionResult } from "@/app/actions/interactions";
import TimeAgo from "../TimeAgo";
import { AUTH_OPEN } from "@/app/components/auth/transitions";
import { useSocket } from "@/app/components/providers/RealtimeProvider";
import { commentsQuery, mergeComment, updateCommentHelpful, updateFeedReview, type FeedPage } from "@/app/lib/queries";
import { useReviewComments } from "@/app/lib/useReaction";
import CommentMenu from "./discussion/CommentMenu";
import HelpfulButton from "./discussion/HelpfulButton";

type Filter = "helpful" | "newest" | "photos";

const INITIAL_VISIBLE = 10;
const LOAD_STEP = 15;

const subscribeHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

function safeDecodeHash(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function countEntries(list: ReviewComment[]): number {
  return list.reduce((sum, c) => sum + 1 + (c.replies ? countEntries(c.replies) : 0), 0);
}

// Community thread with a single composer on top (comment, or rated review if stars are picked).
// Posts, replies and "helpful" votes are saved through the API (signed-in users only); the new
// entry is added to the list right away, and the cached page content is refreshed server-side.
// Live: the list lives in the TanStack Query cache (seeded with the prerendered comments); while the
// page is open it joins the review's Socket.IO room, so other people's posts appear without a reload.
export default function Discussion({
  slug,
  initialComments,
  totalLogs,
  neighborhood,
}: {
  slug: string;
  initialComments: ReviewComment[];
  totalLogs: number;
  neighborhood: string;
}) {
  const { t, lang, href } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const user = useTasteStore((s) => s.user);
  const liveTotalLogs = useReviewComments(slug, totalLogs);
  const queryClient = useQueryClient();
  const query = commentsQuery(lang, slug);
  const { data: comments, refetch, isFetching } = useQuery({ ...query, initialData: initialComments, initialDataUpdatedAt: 0 });
  /** Own posts and live ones from the socket go through here (a comment already listed is skipped). */
  const addComment = (comment: ReviewComment, parentId: string | null) =>
    queryClient.setQueryData(query.queryKey, (cur) => mergeComment(cur, comment, parentId));
  const bumpCommentCount = (exact?: number) => {
    const store = useTasteStore.getState();
    const next = exact ?? (store.commentCounts[slug] ?? totalLogs) + 1;
    store.setCommentCount(slug, next);
    queryClient.setQueriesData<InfiniteData<FeedPage>>({ queryKey: ["feed"] }, (cur) =>
      updateFeedReview(cur, slug, { comments: next }),
    );
  };

  // When opened inside QuickView, `initialComments` only carries a small preview from the feed bundle;
  // fetch the full comment tree immediately on mount even before Socket.IO joins the review room.
  useEffect(() => {
    if (countEntries(initialComments) < totalLogs) {
      void refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, lang]);

  // Live updates for this review. (Re)joining the room also refetches once, to pick up anything
  // posted while the page was prerendered or the connection was down.
  const socket = useSocket();
  useEffect(() => {
    if (!socket) return;
    const join = () => socket.emit("review:join", slug, () => void refetch());
    const onComment = (e: { slug: string; parentId: string | null; comment: ReviewComment }) => {
      if (e.slug === slug) queryClient.setQueryData(commentsQuery(lang, slug).queryKey, (cur) => mergeComment(cur, e.comment, e.parentId));
    };
    const onHelpful = (e: { slug: string; commentId: string; helpful: number }) => {
      if (e.slug === slug) queryClient.setQueryData(commentsQuery(lang, slug).queryKey, (cur) => updateCommentHelpful(cur, e.commentId, e.helpful));
    };
    if (socket.connected) join();
    socket.on("connect", join);
    socket.on("comment:new", onComment);
    socket.on("comment:helpful", onHelpful);
    return () => {
      socket.off("connect", join);
      socket.off("comment:new", onComment);
      socket.off("comment:helpful", onHelpful);
      if (socket.connected) socket.emit("review:leave", slug);
    };
  }, [socket, slug, lang, refetch, queryClient]);
  const [filter, setFilter] = useState<Filter>("helpful");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const [reported, setReported] = useState<string[]>([]);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyError, setReplyError] = useState("");
  const [replyPending, setReplyPending] = useState(false);

  const goLogin = () =>
    router.push(href(`/login?next=${encodeURIComponent(`${pathname}#discussion`)}`), { transitionTypes: AUTH_OPEN });

  const errorText = (res: Extract<ActionResult, { ok: false }>) => {
    if (res.error === "auth") useTasteStore.setState({ user: null });
    if (res.error === "rate") return t.discussion.tooMany;
    return res.error === "auth" ? t.discussion.sessionExpired : t.discussion.postFailed;
  };

  /** Date + rating line for community posts (seeded ones carry a ready-made `meta`). */
  const metaOf = (c: ReviewComment) => {
    if (c.meta || !c.createdAt) return c.meta;
    return (
      <>
        <TimeAgo iso={c.createdAt} />
        {c.rating ? ` • ${t.discussion.rated(c.rating.toFixed(1))}` : ""}
      </>
    );
  };

  // No stars = a plain comment; with stars it's logged as a rated review.
  const publish = async (d: ReviewDraft) => {
    if (!user) return goLogin();
    const content = [d.notes, d.tags.length ? `\n${d.tags.map((tag) => `#${tag.replace(/[^\p{L}\p{N}]+/gu, "")}`).join(" ")}` : ""].join("");
    const form = new FormData();
    form.set("slug", slug);
    form.set("content", content);
    if (d.rating) form.set("rating", String(d.rating));
    if (d.photo) form.set("photo", d.photo);
    const res = await postComment(form);
    if (!res.ok) return errorText(res);
    addComment(
      {
        id: res.id,
        author: user,
        meta: "",
        createdAt: res.createdAt,
        content,
        helpful: 0,
        ...(d.rating && { rating: d.rating }),
        ...(res.photo && { photo: { src: res.photo, caption: "" } }),
      },
      null,
    );
    bumpCommentCount(res.commentCount);
    if (res.rating !== undefined) {
      useTasteStore.getState().setRating(slug, res.rating);
      queryClient.setQueriesData<InfiniteData<FeedPage>>({ queryKey: ["feed"] }, (cur) =>
        updateFeedReview(cur, slug, { rating: res.rating }),
      );
    }
    // Show the new post at the top of the list.
    setFilter("newest");
  };

  const addReply = async (parentId: string) => {
    if (!user) return goLogin();
    const content = replyText.trim();
    if (!content || replyPending) return;
    const form = new FormData();
    form.set("slug", slug);
    form.set("content", content);
    form.set("parentId", parentId);
    setReplyPending(true);
    const res = await postComment(form);
    setReplyPending(false);
    if (!res.ok) return setReplyError(errorText(res));
    const reply: ReviewComment = { id: res.id, author: user, meta: "", createdAt: res.createdAt, content, helpful: 0 };
    addComment(reply, parentId);
    bumpCommentCount(res.commentCount);
    setReplyText("");
    setReplyError("");
    setReplyTo(null);
  };

  const urlHash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");

  const shown = (() => {
    const list = filter === "photos" ? comments.filter((c) => c.photo) : [...comments];
    // "newest": state is already newest-first; "helpful": highest helpful count first.
    return filter === "helpful" ? list.sort((a, b) => b.helpful - a.helpful) : list;
  })();

  // If the URL hash targets a specific comment (`#comment-<id>`), make sure it's rendered (not behind "Load more").
  const targetIndex = (() => {
    const hash = safeDecodeHash(urlHash.slice(1));
    if (!hash.startsWith("comment-")) return -1;
    const id = hash.slice("comment-".length);
    return shown.findIndex((c) => c.id === id || c.replies?.some((r) => r.id === id));
  })();
  const effectiveVisible = targetIndex >= visibleCount ? targetIndex + 1 : visibleCount;
  const visible = shown.slice(0, effectiveVisible);
  const remaining = Math.max(0, shown.length - visible.length);

  const filterBtn = (key: Filter, label: ReactNode) => (
    <button
      type="button"
      aria-pressed={filter === key}
      onClick={() => {
        setFilter(key);
        setVisibleCount(INITIAL_VISIBLE);
      }}
      className={cn(
        "flex items-center gap-1 rounded-md px-3 py-1.5 text-label-md font-semibold transition-colors",
        filter === key ? "bg-surface-container-lowest text-on-surface shadow-sm" : "text-on-surface-variant hover:text-on-surface",
      )}
    >
      {label}
    </button>
  );

  return (
    <section id="discussion" className="scroll-mt-28 rounded-2xl bg-surface-container-lowest p-6 shadow-sm">
      <div className="mb-6">
        <h3 className="font-heading text-headline-sm font-semibold text-on-surface">{t.discussion.title}</h3>
        <p className="text-label-sm font-bold text-outline">
          {t.discussion.subtitle(liveTotalLogs, neighborhood)}
        </p>
      </div>

      <div className="mb-6 border-b border-outline-variant/30 pb-6">
        <ReviewForm inline onPublish={publish} />
      </div>

      <div className="mb-4 flex justify-end">
        <div className="flex rounded-lg bg-surface-container p-1">
          {filterBtn("helpful", t.discussion.helpful)}
          {filterBtn("newest", t.discussion.newest)}
          {filterBtn("photos", <><HugeiconsIcon icon={Camera01Icon} size={14} /> {t.discussion.photos}</>)}
        </div>
      </div>

      {shown.length === 0 && (
        <p className="rounded-xl bg-surface-container-low p-6 text-center text-body-sm text-on-surface-variant">
          {filter === "photos" ? t.discussion.noPhotos : t.discussion.noReviews}
        </p>
      )}

      {isFetching && countEntries(comments) < liveTotalLogs && (
        <p className="mb-4 text-center text-label-md font-semibold text-outline animate-pulse">
          {t.discussion.loadingAll}
        </p>
      )}

      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {visible.map((c) => {
            return (
              <motion.div
                key={c.id}
                id={`comment-${c.id}`}
                layout
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="scroll-mt-28 rounded-xl border border-outline-variant/30 p-4 transition-[box-shadow,border-color] duration-500 data-highlight:border-primary/50 data-highlight:ring-4 data-highlight:ring-primary/25"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar author={c.author} size={40} />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-title-md font-semibold text-on-surface">{c.author.name}</span>
                        {(c.badge ?? (c.author.id === user?.id && t.discussion.you)) && (
                          <span className="rounded-full bg-tertiary-fixed px-2 py-0.5 text-label-sm font-bold text-on-tertiary-fixed">
                            {c.badge ?? t.discussion.you}
                          </span>
                        )}
                      </div>
                      <span className="text-label-sm font-bold text-outline">{metaOf(c)}</span>
                    </div>
                  </div>
                  <CommentMenu id={c.id} reported={reported.includes(c.id)} onReport={() => setReported((r) => [...r, c.id])} />
                </div>

                {reported.includes(c.id) && (
                  <p role="status" className="mb-3 rounded-lg bg-surface-container-low px-3 py-2 text-label-sm font-semibold text-on-surface-variant">
                    {t.discussion.reported}
                  </p>
                )}
                <p className="mb-3 whitespace-pre-line text-body-md text-on-surface-variant">{c.content}</p>

                {c.photo && (
                  <div className="mb-3 flex max-w-md items-center gap-3 rounded-lg bg-surface-container-low p-2">
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md">
                      <Image src={c.photo.src} alt={c.photo.caption || t.discussion.photoAlt(c.author.name)} fill sizes="96px" className="object-cover" />
                    </div>
                    <span className="text-label-sm text-on-surface-variant">{c.photo.caption || t.discussion.photoAlt(c.author.name)}</span>
                  </div>
                )}

                <div className="flex items-center gap-4 text-label-md font-semibold text-on-surface-variant">
                  <HelpfulButton comment={c} onGuest={goLogin} />
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) return goLogin();
                      setReplyText("");
                      setReplyError("");
                      setReplyTo(replyTo === c.id ? null : c.id);
                    }}
                    className="flex items-center gap-1 hover:text-primary"
                  >
                    <HugeiconsIcon icon={ArrowTurnBackwardIcon} size={16} /> {t.discussion.reply}
                  </button>
                </div>

                {c.replies?.map((r) => (
                  <div
                    key={r.id}
                    id={`comment-${r.id}`}
                    className="mt-4 ml-6 flex scroll-mt-28 gap-3 border-l-2 border-primary/20 pl-4 transition-[box-shadow] duration-500 data-highlight:rounded-lg data-highlight:ring-4 data-highlight:ring-primary/25"
                  >
                    <Avatar author={r.author} size={32} />
                    <div className="flex-1 rounded-lg bg-surface-container-low p-3">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="text-label-md font-semibold text-on-surface">{r.author.name}</span>
                        {r.badge && <span className="rounded-full bg-primary-fixed px-2 py-0.5 text-label-sm font-bold text-on-primary-fixed">{r.badge}</span>}
                      </div>
                      <p className="text-body-sm text-on-surface-variant">{r.content}</p>
                    </div>
                  </div>
                ))}

                {replyTo === c.id && (
                  <form
                    className="mt-3 ml-6 flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void addReply(c.id);
                    }}
                  >
                    <input
                      autoFocus
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={t.discussion.replyTo(c.author.name)}
                      className="h-9 flex-1 rounded-lg border border-outline-variant/60 px-3 text-body-sm focus:border-primary focus:outline-none"
                    />
                    <button type="submit" disabled={replyPending} className="h-9 rounded-lg bg-on-surface px-3 text-label-md font-semibold text-surface disabled:opacity-60">
                      {t.discussion.reply}
                    </button>
                  </form>
                )}
                {replyTo === c.id && replyError && (
                  <p role="alert" className="mt-2 ml-6 text-label-sm font-semibold text-destructive">{replyError}</p>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {remaining > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setVisibleCount((n) => n + LOAD_STEP)}
            className="rounded-lg bg-surface-container px-4 py-2 text-label-md font-semibold text-on-surface transition-colors hover:bg-surface-container-high"
          >
            {t.discussion.loadMore(remaining)}
          </button>
          <button
            type="button"
            onClick={() => setVisibleCount(shown.length)}
            className="rounded-lg border border-outline-variant/60 px-4 py-2 text-label-md font-semibold text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
          >
            {t.discussion.showAll(shown.length)}
          </button>
        </div>
      )}
    </section>
  );
}

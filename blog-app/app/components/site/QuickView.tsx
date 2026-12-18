"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Location01Icon, MapsIcon } from "@hugeicons/core-free-icons";
import ReviewBody from "./review/ReviewBody";
import Discussion from "./review/Discussion";
import DetailSidebar from "./review/DetailSidebar";
import MapEmbed from "@/app/components/maps/Map";
import { priceLabel } from "@/app/lib/content";
import { useReviewComments, useReviewLikes } from "@/app/lib/useReaction";
import type { Review } from "@/app/interface/Review";
import Avatar from "./Avatar";
import { useI18n } from "@/app/i18n/client";
import { LikeButton, SaveButton } from "./ToggleButtons";
import QuickViewCarousel from "./QuickViewCarousel";
import QuickViewComments from "./QuickViewComments";

// Quick-view overlay for a feed card, based on the overlay in app/components/card/card.tsx:
// dark backdrop, a details panel that scales in after the card has flown to it,
// and an "Open Map" button that slides a map panel in beside it.
export default function QuickView({
  review: initialReview,
  initialOpenComments = false,
  panelRef,
  onClose,
}: {
  review: Review;
  /** Open straight into the expanded view and scroll to the comments section. */
  initialOpenComments?: boolean;
  /** The card flies to the center of this panel. */
  panelRef: RefObject<HTMLDivElement | null>;
  onClose: () => void;
}) {
  const [showMap, setShowMap] = useState(false);
  // The review shown can change in place when picking one from "More Bites Nearby".
  const [review, setReview] = useState(initialReview);
  // "Read Full Dispatch" expands this dialog into the full review in place (GFN-style)
  // instead of navigating away from the feed.
  const [expanded, setExpanded] = useState(initialOpenComments);
  const scrollToCommentsRef = useRef(initialOpenComments);
  const reduceMotion = useReducedMotion();
  const { t, href, content } = useI18n();
  const likes = useReviewLikes(review.slug, review.likes);
  const commentCount = useReviewComments(review.slug, review.comments);
  // Card sequence in ReviewCard: 0.3s shrink + 0.5s move, then it fades into the panel.
  const panelDelay = reduceMotion ? 0 : 0.8;

  // Close on Escape and lock page scroll while open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  // While expanded, show the review's own URL without navigating or reloading
  // (Next.js syncs native history.replaceState with its router). Restore the feed URL on collapse/close.
  useEffect(() => {
    if (!expanded) return;
    const previousUrl = window.location.pathname + window.location.search + window.location.hash;
    window.history.replaceState(window.history.state, "", href(`/reviews/${review.slug}`));
    return () => window.history.replaceState(window.history.state, "", previousUrl);
  }, [expanded, review.slug, href]);

  const showReview = (slug: string) => {
    const next = content.getReview(slug);
    if (!next) return;
    setReview(next);
    panelRef.current?.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const expand = () => {
    setShowMap(false); // the full review has its own map in the sidebar
    setExpanded(true);
  };

  const openDiscussion = () => {
    scrollToCommentsRef.current = true;
    expand();
  };

  useEffect(() => {
    if (!expanded || !scrollToCommentsRef.current) return;
    scrollToCommentsRef.current = false;
    const delayMs = reduceMotion ? 0 : initialOpenComments ? 950 : 350;
    const id = window.setTimeout(() => {
      const target = panelRef.current?.querySelector("#discussion");
      target?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }, delayMs);
    return () => window.clearTimeout(id);
  }, [expanded, review.slug, panelRef, reduceMotion, initialOpenComments]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      transition={{ duration: 0.25, ease: "easeIn" }}
    >
      {/* Animate the real max-width (not `layout`, whose scaleX stretches the content).
          On desktop the details panel keeps a fixed width, so opening the map only widens the
          dialog: the details slide right, the map fills the new space on the left, and the
          height never changes (no text re-wrapping). */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        onClick={(e) => e.stopPropagation()}
        initial={false}
        animate={{
          maxWidth: expanded || showMap ? 1152 : 672, // max-w-6xl : max-w-2xl
          // Grow to a fixed 90vh when expanded so the full review scrolls inside the dialog.
          height: expanded ? "90vh" : "auto",
        }}
        transition={{ duration: reduceMotion ? 0 : 0.35, ease: "easeInOut" }}
        className="flex max-h-[90vh] w-full flex-col-reverse lg:flex-row"
      >
        {/* Map panel: slides in beside the details (below them on phones) */}
        <AnimatePresence>
          {showMap && (
            <motion.div
              key="map"
              // Slides out from behind the details panel towards the left.
              initial={{ x: reduceMotion ? 0 : 120, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: reduceMotion ? 0 : 120, opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: reduceMotion ? 0 : 0.35, ease: "easeInOut" }}
              className="flex h-64 shrink-0 flex-col rounded-b-2xl bg-surface-container-lowest p-4 lg:h-auto lg:min-w-0 lg:flex-1 lg:shrink lg:rounded-l-2xl lg:rounded-br-none"
            >
              <p className="mb-2 flex items-center gap-1.5 text-label-md font-semibold text-on-surface">
                <HugeiconsIcon icon={Location01Icon} size={16} className="text-primary" />
                {review.spot} · {review.neighborhood}
              </p>
              <div className="min-h-0 flex-1">
                <MapEmbed
                  query={`${review.spot}, ${review.neighborhood}, ${t.header.location.areas[review.area]}`}
                  title={t.quickView.mapOf(review.spot)}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Details panel (the card's flight target) */}
        <motion.div
          ref={panelRef}
          // This panel is the scroll container: layoutScroll lets the `layout` animations inside
          // (e.g. Discussion comments) account for its scroll offset instead of jumping.
          layoutScroll
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          // Delay only on open (wait for the card to land); close immediately.
          exit={{ scale: 0, transition: { duration: 0.2 } }}
          transition={{ delay: panelDelay, type: "spring", stiffness: 260, damping: 24 }}
          className={`relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain ${expanded ? "" : "lg:w-[42rem] lg:flex-none"} bg-surface-container-lowest shadow-2xl ${
            showMap ? "rounded-t-2xl lg:rounded-l-none lg:rounded-r-2xl" : "rounded-2xl"
          }`}
        >
          <QuickViewCarousel key={review.slug} review={review} expanded={expanded} onClose={onClose} />

          {/* Content staggers in once the panel has opened */}
          <motion.div
            className="flex flex-col gap-4 p-6"
            initial="hidden"
            animate="show"
            variants={{ hidden: {}, show: { transition: { delayChildren: panelDelay + 0.2, staggerChildren: 0.06 } } }}
          >
            {[
              <div key="head">
                <span className="text-label-sm font-bold text-outline uppercase">
                  {review.spot} · {priceLabel(review.price)} · {review.cuisine}
                </span>
                <h2 id="quick-view-title" className="font-heading text-headline-md font-semibold text-on-surface">{review.dish}</h2>
                <span className="flex items-center gap-1 text-body-sm text-on-surface-variant">
                  <HugeiconsIcon icon={Location01Icon} size={14} className="text-primary" />
                  {review.neighborhood} • {t.quickView.away(review.distanceKm)}
                </span>
              </div>,
              <p key="quote" className="text-body-lg text-on-surface-variant">&ldquo;{review.quote}&rdquo;</p>,
              review.quickScores ? (
                <div key="scores" className="grid max-w-sm grid-cols-3 gap-2 rounded-xl bg-surface-container-low p-3 text-center">
                  {(["taste", "value", "vibe"] as const).map((k) => (
                    <div key={k}>
                      <span className="block text-label-sm font-bold text-outline">{t.common[k]}</span>
                      <span className="text-title-lg font-semibold text-primary">{review.quickScores![k].toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div key="tags" className="flex flex-wrap gap-2">
                  {review.tags.map((t) => (
                    <span key={t} className="rounded-full bg-surface-container px-2.5 py-1 text-label-sm font-bold text-on-surface-variant">{t}</span>
                  ))}
                </div>
              ),
              <div key="author" className="flex items-center gap-3 border-t border-outline-variant/30 pt-4">
                <Avatar author={review.author} size={36} />
                <div>
                  <p className="text-title-md font-semibold text-on-surface">{review.author.name}</p>
                  <p className="text-label-sm font-bold text-outline">{t.quickView.stats(likes, commentCount)}</p>
                </div>
              </div>,
              <div key="actions" className="flex flex-wrap items-center gap-2">
                {!expanded && (
                  <button
                    type="button"
                    aria-pressed={showMap}
                    onClick={() => setShowMap((m) => !m)}
                    className="flex h-10 items-center gap-1.5 rounded-lg border border-outline-variant/60 px-4 text-title-md font-semibold text-on-surface transition-colors hover:bg-surface-container-low"
                  >
                    <HugeiconsIcon icon={MapsIcon} size={18} />
                    {showMap ? t.quickView.hideMap : t.quickView.openMap}
                  </button>
                )}
                <LikeButton
                  slug={review.slug}
                  baseCount={review.likes}
                  className="h-10 rounded-lg border border-outline-variant/60 px-4 text-title-md font-semibold text-on-surface hover:bg-surface-container-low"
                />
                <SaveButton
                  slug={review.slug}
                  withLabel
                  className="h-10 rounded-lg border border-outline-variant/60 px-4 text-title-md font-semibold text-on-surface hover:bg-surface-container-low"
                />
                {!expanded && (
                  <button
                    type="button"
                    onClick={expand}
                    className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-title-md font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container"
                  >
                    {t.common.readFullDispatch}
                    <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
                  </button>
                )}
              </div>,
              ...(!expanded
                ? [
                    <QuickViewComments
                      key="comments"
                      review={review}
                      commentCount={commentCount}
                      onOpenDiscussion={openDiscussion}
                    />,
                  ]
                : []),
            ].map((child) => (
              <motion.div
                key={child.key}
                variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
              >
                {child}
              </motion.div>
            ))}
          </motion.div>

          {/* Full review: fades in below the summary once expanded (same content as /reviews/[slug]) */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                key={`full-${review.slug}`}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduceMotion ? 0 : 0.3, duration: 0.4, ease: "easeOut" }}
                className="grid items-start gap-6 border-t border-outline-variant/30 bg-surface px-4 py-6 sm:px-6 lg:grid-cols-12"
              >
                <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
                  <ReviewBody review={review} />
                  <Discussion
                    key={review.slug}
                    slug={review.slug}
                    initialComments={[...(review.threads ?? []), ...(review.detail?.discussion ?? [])]}
                    totalLogs={review.detail?.totalLogs ?? review.comments}
                    neighborhood={review.neighborhood.split(",")[0]}
                  />
                </div>
                <div className="min-w-0 lg:col-span-4">
                  <DetailSidebar review={review} onSelectReview={showReview} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

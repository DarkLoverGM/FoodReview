"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, type RefObject } from "react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkBadge01Icon, Comment01Icon, Location01Icon, StarIcon } from "@hugeicons/core-free-icons";
import type { Review } from "@/app/interface/Review";
import { priceLabel } from "@/app/lib/content";
import { useReviewComments, useReviewRating } from "@/app/lib/useReaction";
import { useI18n } from "@/app/i18n/client";
import Avatar from "./Avatar";
import ShareButton from "./ShareButton";
import { LikeButton, SaveButton } from "./ToggleButtons";

// Feed card.
// - With `onSelect` (feed): clicking the card opens a quick view. The "fly" animation is based on
//   app/components/card/card.tsx: shrink -> move to the center of the quick-view panel -> grow & fade into it.
// - Without `onSelect` (e.g. Saved page): the title link is stretched over the card and navigates.
// Interactive buttons sit above the stretched element with `relative z-10`.
export default function ReviewCard({
  review,
  onSelect,
  onSelectComments,
  isSelected = false,
  targetRef,
}: {
  review: Review;
  onSelect?: () => void;
  onSelectComments?: () => void;
  isSelected?: boolean;
  /** Element the card flies to when selected (the quick-view panel). */
  targetRef?: RefObject<HTMLDivElement | null>;
}) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotion();
  const { t, href } = useI18n();
  const rating = useReviewRating(review.slug, review.rating);
  const commentCount = useReviewComments(review.slug, review.comments);

  useEffect(() => {
    const el = scope.current;
    if (!el || !targetRef) return;

    if (!isSelected) {
      animate(el, { x: 0, y: 0, scale: 1, opacity: 1 }, { duration: 0.4, ease: "easeInOut" });
      return;
    }
    if (reduceMotion) return;

    const target = targetRef.current;
    if (!target) return;

    // Distance from the card's center to the panel's center (scaling keeps the center fixed).
    const card = el.getBoundingClientRect();
    const panel = target.getBoundingClientRect();
    const dx = panel.left + panel.width / 2 - (card.left + card.width / 2);
    const dy = panel.top + panel.height / 2 - (card.top + card.height / 2);

    // Stop the sequence if the quick view is closed mid-way, so the steps don't fight the "return" animation.
    let cancelled = false;
    (async () => {
      await animate(el, { scale: 0.05 }, { duration: 0.3, ease: "easeOut" });
      if (cancelled) return;
      await animate(el, { x: dx, y: dy }, { duration: 0.5, ease: "easeInOut" });
      if (cancelled) return;
      await animate(el, { scale: 1.1, opacity: 0 }, { duration: 0.3, ease: "easeOut" });
    })();
    return () => {
      cancelled = true;
    };
  }, [isSelected, animate, scope, targetRef, reduceMotion]);

  return (
    <motion.div ref={scope} className="h-full">
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl active:scale-[0.99]">
        {onSelect && (
          <button
            type="button"
            onClick={onSelect}
            aria-label={t.card.quickView(review.dish)}
            aria-haspopup="dialog"
            className="absolute inset-0 z-[1] cursor-pointer rounded-2xl focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          />
        )}
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-container">
          <Image
            src={review.image}
            alt={review.dish}
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-container-lowest/90 px-2.5 py-1 text-label-sm font-bold text-on-surface shadow-xs backdrop-blur-md">
              <HugeiconsIcon icon={StarIcon} size={14} fill="currentColor" className="text-star" /> {rating.toFixed(1)}
            </span>
            {review.badge && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-label-sm font-bold tracking-wider text-on-primary uppercase">{review.badge}</span>
            )}
          </div>
          <SaveButton
            slug={review.slug}
            className="absolute top-3 right-3 z-10 size-8 rounded-full bg-surface-container-lowest/90 text-on-surface backdrop-blur-md"
          />
          <div className="absolute bottom-3 left-3">
            <span className="inline-flex items-center gap-1 rounded-md bg-on-background/70 px-2.5 py-1 text-label-sm font-bold text-surface backdrop-blur-sm">
              <HugeiconsIcon icon={Location01Icon} size={14} className="text-primary-fixed" /> {review.neighborhood} • {review.distanceKm} {t.common.km}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-label-sm font-bold text-outline uppercase">{review.spot}</span>
            <span className="text-label-sm font-bold text-on-surface-variant">
              {priceLabel(review.price)} • {review.cuisine}
            </span>
          </div>
          <h2 className="mb-2 text-title-lg leading-tight font-semibold text-on-surface transition-colors group-hover:text-primary">
            {/* Feed: plain text, so clicking the title opens the quick view like the rest of the card
              (the full review is one click away via "Read Full Dispatch").
              No quick view (e.g. Saved page): the title link is stretched over the card. */}
            {onSelect ? (
              review.dish
            ) : (
              <Link href={href(`/reviews/${review.slug}`)} className="after:absolute after:inset-0">
                {review.dish}
              </Link>
            )}
          </h2>
          <p className="mb-2 line-clamp-2 text-body-sm text-on-surface-variant">&ldquo;{review.quote}&rdquo;</p>

          {review.quickScores ? (
            <div className="mb-2 grid grid-cols-3 gap-1.5 rounded-xl bg-surface-container-low p-2 text-center">
              {(["taste", "value", "vibe"] as const).map((k) => (
                <div key={k} className="flex flex-col">
                  <span className="text-label-sm font-bold text-outline">{t.common[k]}</span>
                  <span className="text-title-md font-semibold text-primary">{review.quickScores![k].toFixed(1)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {review.tags.map((t) => (
                <span key={t} className="rounded-md border border-outline-variant/40 px-2 py-0.5 text-label-sm font-semibold text-on-surface-variant">
                  {t}
                </span>
              ))}
            </div>
          )}

          <div className="mt-auto flex items-center justify-between border-t border-outline-variant/20 pt-3">
            <div className="flex items-center gap-2">
              <Avatar author={review.author} size={28} />
              <span className="text-label-md font-semibold text-on-surface">{review.author.name}</span>
              {review.author.verified && (
                <HugeiconsIcon icon={CheckmarkBadge01Icon} size={16} className="text-tertiary" aria-label={t.common.verifiedDiner} />
              )}
            </div>
            <div className="relative z-10 flex items-center gap-3 text-label-md font-semibold text-on-surface-variant">
              <LikeButton slug={review.slug} baseCount={review.likes} />
              {onSelect ? (
                <button
                  type="button"
                  onClick={onSelectComments ?? onSelect}
                  aria-label={t.card.openComments(review.dish)}
                  className="flex cursor-pointer items-center gap-1 transition-colors hover:text-primary"
                >
                  <HugeiconsIcon icon={Comment01Icon} size={18} /> {commentCount}
                </button>
              ) : (
                <Link
                  href={href(`/reviews/${review.slug}#discussion`)}
                  aria-label={t.card.openComments(review.dish)}
                  className="flex items-center gap-1 transition-colors hover:text-primary"
                >
                  <HugeiconsIcon icon={Comment01Icon} size={18} /> {commentCount}
                </Link>
              )}
              <ShareButton path={`/reviews/${review.slug}`} title={review.dish} />
            </div>
          </div>
        </div>
      </article>
    </motion.div>
  );
}

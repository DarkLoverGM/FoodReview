"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import type { Review } from "@/app/interface/Review";
import { useI18n } from "@/app/i18n/client";
import { commentsQuery } from "@/app/lib/queries";
import { useReviewRating } from "@/app/lib/useReaction";

const AUTO_ADVANCE_MS = 3500;
const SWIPE_THRESHOLD_PX = 40;

/**
 * Interactive horizontal photo carousel for the QuickView header:
 * supports auto-advance, prev/next buttons, pointer drag/swipe, and dot indicators,
 * pulling the hero photo + review gallery + live community comment photos.
 */
export default function QuickViewCarousel({
  review,
  expanded,
  onClose,
}: {
  review: Review;
  expanded: boolean;
  onClose: () => void;
}) {
  const { t, lang } = useI18n();
  const reduceMotion = useReducedMotion();
  const rating = useReviewRating(review.slug, review.rating);
  const { data: liveComments } = useQuery({
    ...commentsQuery(lang, review.slug),
    enabled: false,
  });

  const slides = (() => {
    const seen = new Set<string>([review.image]);
    const list: { src: string; caption: string; hero?: boolean }[] = [
      { src: review.image, caption: review.dish, hero: true },
    ];
    const add = (src: string, caption: string) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      list.push({ src, caption });
    };
    for (const g of review.detail?.gallery ?? []) add(g.src, g.caption);
    for (const g of review.gallery ?? []) add(g.src, g.caption);
    for (const c of liveComments ?? []) {
      if (c.photo?.src) add(c.photo.src, c.photo.caption || t.discussion.photoAlt(c.author.name));
    }
    return list;
  })();

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [tick, setTick] = useState(0);
  const dragRef = useRef({ id: -1, startX: 0 });

  const safeIndex = slides.length > 0 ? index % slides.length : 0;
  const multiple = slides.length > 1;

  const goTo = useCallback(
    (next: number) => {
      if (!slides.length) return;
      setIndex(((next % slides.length) + slides.length) % slides.length);
      setTick((n) => n + 1);
    },
    [slides.length],
  );

  // Auto-advance when multiple photos exist; pauses while hovering, focused, or dragging.
  useEffect(() => {
    if (!multiple || reduceMotion || paused || dragging) return;
    const id = window.setInterval(() => {
      setIndex((cur) => (cur + 1) % slides.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [multiple, reduceMotion, paused, dragging, slides.length, tick]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (!multiple || e.button !== 0) return;
    dragRef.current = { id: e.pointerId, startX: e.clientX };
    setDragging(true);
    setDragX(0);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerId !== dragRef.current.id) return;
    setDragX(e.clientX - dragRef.current.startX);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (e.pointerId !== dragRef.current.id) return;
    const delta = e.clientX - dragRef.current.startX;
    dragRef.current.id = -1;
    setDragging(false);
    setDragX(0);
    if (delta <= -SWIPE_THRESHOLD_PX) goTo(safeIndex + 1);
    else if (delta >= SWIPE_THRESHOLD_PX) goTo(safeIndex - 1);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={t.review.gallery}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        "relative shrink-0 overflow-hidden bg-surface-container transition-[height] duration-500 ease-in-out",
        expanded ? "h-64 sm:h-96" : "h-52 sm:h-64",
      )}
    >
      <motion.div
        className={cn("flex h-full w-full select-none", multiple && "cursor-grab touch-pan-y active:cursor-grabbing")}
        animate={{ x: `calc(${-safeIndex * 100}% + ${dragX}px)` }}
        transition={dragging || reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {slides.map((s, i) => (
          <div
            key={`${i}-${s.src}`}
            role="group"
            aria-roledescription="slide"
            aria-label={t.review.photoOf(i + 1, slides.length)}
            className="relative h-full w-full shrink-0"
          >
            <Image
              src={s.src}
              alt={s.caption}
              fill
              draggable={false}
              sizes="(min-width: 1024px) 1024px, 100vw"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-on-background/65 via-transparent to-on-background/15" />
            {!s.hero && s.caption && (
              <span className="pointer-events-none absolute top-3 left-3 max-w-[75%] truncate rounded-md bg-on-background/65 px-2.5 py-1 text-label-sm font-semibold text-white backdrop-blur-md">
                {s.caption}
              </span>
            )}
          </div>
        ))}
      </motion.div>

      {multiple && (
        <>
          <button
            type="button"
            onClick={() => goTo(safeIndex - 1)}
            aria-label={t.review.prevPhoto}
            className="absolute top-1/2 left-3 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-surface-container-lowest/90 text-on-surface shadow-sm backdrop-blur-md transition-colors hover:text-primary"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
          </button>
          <button
            type="button"
            onClick={() => goTo(safeIndex + 1)}
            aria-label={t.review.nextPhoto}
            className="absolute top-1/2 right-3 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-surface-container-lowest/90 text-on-surface shadow-sm backdrop-blur-md transition-colors hover:text-primary"
          >
            <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
          </button>

          {/* Dot indicators */}
          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-on-background/55 px-2.5 py-1.5 backdrop-blur-md">
            {slides.map((s, i) => (
              <button
                key={`dot-${i}-${s.src}`}
                type="button"
                aria-label={t.review.photoOf(i + 1, slides.length)}
                aria-current={i === safeIndex ? "true" : undefined}
                onClick={() => goTo(i)}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === safeIndex ? "w-5 bg-white" : "w-1.5 bg-white/55 hover:bg-white/80",
                )}
              />
            ))}
          </div>

          <span className="pointer-events-none absolute right-3 bottom-3 z-10 rounded-full bg-on-background/70 px-2.5 py-1 text-label-sm font-bold text-white backdrop-blur-md">
            {t.review.photoOf(safeIndex + 1, slides.length)}
          </span>
        </>
      )}

      <button
        type="button"
        autoFocus
        onClick={onClose}
        aria-label={t.quickView.close}
        className="absolute top-3 right-3 z-10 flex size-9 items-center justify-center rounded-full bg-surface-container-lowest/90 text-on-surface backdrop-blur-md hover:text-primary"
      >
        <HugeiconsIcon icon={Cancel01Icon} size={18} />
      </button>

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-surface-container-lowest/90 px-2.5 py-1 text-label-sm font-bold text-on-surface">
          <HugeiconsIcon icon={StarIcon} size={14} fill="currentColor" className="text-star" /> {rating.toFixed(1)}
        </span>
        {review.badge && (
          <span className="rounded-full bg-primary px-2 py-0.5 text-label-sm font-bold tracking-wider text-on-primary uppercase">
            {review.badge}
          </span>
        )}
      </div>
    </div>
  );
}

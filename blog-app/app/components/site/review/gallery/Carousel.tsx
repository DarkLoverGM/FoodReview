"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, Camera01Icon } from "@hugeicons/core-free-icons";
import type { Review } from "@/app/interface/Review";
import HeroCaption from "./HeroCaption";

/** Auto-advance to the next photo every this many ms. */
const INTERVAL = 3000;

export type GallerySlide = { src: string; caption: string; hero?: boolean };

export default function Carousel({
  review,
  slides,
  labels,
  photoCountLabel,
}: {
  review: Review;
  slides: GallerySlide[];
  labels: { gallery: string; prevPhoto: string; nextPhoto: string; photoOf: (i: number, n: number) => string };
  photoCountLabel?: string;
}) {
  const reduceMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const setWidth = useRef(0); // width of one copy of the slides
  const x = useMotionValue(0);
  const wrapped = useTransform(x, (v) => {
    const w = setWidth.current;
    return w ? (((v % w) + w) % w) - w : 0;
  });
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Measure one copy (half the track) and keep it current on resize.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      setWidth.current = track.scrollWidth / 2;
      x.set(x.get()); // re-run the wrap with the new width
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, [x]);

  const slideTo = useCallback(
    (target: number) => animate(x, target, { duration: reduceMotion ? 0 : 0.6, ease: "easeInOut" }),
    [x, reduceMotion],
  );
  const slideWidth = useCallback(() => setWidth.current / slides.length, [slides.length]);

  const step = useCallback(
    (dir: 1 | -1) => {
      // Move to the next slide edge in that direction.
      const w = slideWidth();
      if (!w) return;
      const cur = x.get();
      slideTo(dir === 1 ? Math.floor(cur / w - 0.01) * w : Math.ceil(cur / w + 0.01) * w);
    },
    [x, slideTo, slideWidth],
  );

  // Auto-advance. Restarts after every manual step/drag (tick changes), so it never jumps right after one.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (reduceMotion || paused || dragging) return;
    const id = setInterval(() => step(1), INTERVAL);
    return () => clearInterval(id);
  }, [reduceMotion, paused, dragging, step, tick]);
  const manualStep = (dir: 1 | -1) => {
    step(dir);
    setTick((n) => n + 1);
  };

  // Drag / swipe with pointer events (touch-action: pan-y keeps vertical page scrolling on phones).
  const drag = useRef({ id: -1, startX: 0, startValue: 0 });
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, startX: e.clientX, startValue: x.get() };
    setDragging(true);
    x.stop();
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerId !== drag.current.id) return;
    x.set(drag.current.startValue + e.clientX - drag.current.startX);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (e.pointerId !== drag.current.id) return;
    drag.current.id = -1;
    setDragging(false);
    // Snap to the nearest photo.
    const w = slideWidth();
    if (w) slideTo(Math.round(x.get() / w) * w);
    setTick((n) => n + 1);
  };

  const btn =
    "absolute top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface-container-lowest/90 text-on-surface shadow-md backdrop-blur-md transition-colors hover:text-primary";

  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.gallery}
      className="group relative mb-6 overflow-hidden rounded-2xl"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <motion.div
        ref={trackRef}
        style={{ x: wrapped }}
        className="flex w-max cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {[0, 1].map((copy) =>
          slides.map((s, i) => (
            <div
              key={`${copy}-${i}-${s.src}`}
              // The second copy only exists for the seamless loop.
              aria-hidden={copy === 1 || undefined}
              role={copy === 0 ? "group" : undefined}
              aria-roledescription={copy === 0 ? "slide" : undefined}
              aria-label={copy === 0 ? labels.photoOf(i + 1, slides.length) : undefined}
              className="shrink-0 pr-3"
            >
              <div className="relative aspect-[4/3] w-[80vw] overflow-hidden rounded-2xl bg-surface-container sm:w-[28rem] lg:w-[36rem]">
                <Image
                  src={s.src}
                  alt={copy === 0 ? s.caption : ""}
                  fill
                  draggable={false}
                  preload={s.hero && copy === 0}
                  sizes="(min-width: 1024px) 576px, (min-width: 640px) 448px, 80vw"
                  className="object-cover"
                />
                {s.hero ? (
                  <HeroCaption review={review} />
                ) : (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-t from-on-background/60 to-transparent" />
                    <span className="absolute bottom-3 left-3 text-label-md font-bold text-white">{s.caption}</span>
                  </>
                )}
              </div>
            </div>
          )),
        )}
      </motion.div>

      {photoCountLabel && (
        <span className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-on-background/70 px-3 py-1 text-label-sm font-bold text-white backdrop-blur-md">
          <HugeiconsIcon icon={Camera01Icon} size={14} />
          {photoCountLabel}
        </span>
      )}

      <button type="button" onClick={() => manualStep(-1)} aria-label={labels.prevPhoto} className={`${btn} left-3`}>
        <HugeiconsIcon icon={ArrowLeft01Icon} size={20} />
      </button>
      <button type="button" onClick={() => manualStep(1)} aria-label={labels.nextPhoto} className={`${btn} right-3`}>
        <HugeiconsIcon icon={ArrowRight01Icon} size={20} />
      </button>
    </section>
  );
}

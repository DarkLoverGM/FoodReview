"use client";
import { animate, motion, useAnimate, useMotionValue, useMotionValueEvent } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Review } from "@/app/interface/Review";
import { SLICE_FILLS, SPIN_SECONDS } from "./questions";

export default function Wheel({
  items,
  rotation,
  winner,
  onStop,
}: {
  items: Review[];
  rotation: number;
  winner: number;
  onStop: () => void;
}) {
  const slice = 360 / items.length;
  const point = (deg: number, r = 100) => {
    const rad = ((deg - 90) * Math.PI) / 180; // 0° = top, clockwise
    return [r * Math.cos(rad), r * Math.sin(rad)];
  };
  const label = (s: string) => (s.length > 14 ? s.slice(0, 13) + "…" : s);

  const [stopped, setStopped] = useState(false);
  const rotate = useMotionValue(0);
  const [pointer, animatePointer] = useAnimate<HTMLDivElement>();
  const lastSlice = useRef(0);
  const onStopRef = useRef(onStop);
  useEffect(() => {
    onStopRef.current = onStop;
  });

  // Spin: a short wind-up backwards, then the long ease-out to the target.
  useEffect(() => {
    if (rotation === 0) {
      rotate.set(0);
      lastSlice.current = 0;
      return;
    }
    const controls = animate(rotate, [0, -14, rotation], {
      duration: SPIN_SECONDS + 0.35,
      times: [0, 0.08, 1],
      ease: ["easeOut", [0.12, 0.75, 0.2, 1]],
      onComplete: () => {
        setStopped(true);
        onStopRef.current();
      },
    });
    return () => controls.stop();
  }, [rotation, rotate]);

  // Pointer flicks every time a slice edge passes under it.
  useMotionValueEvent(rotate, "change", (v) => {
    const s = Math.floor(v / slice);
    if (s === lastSlice.current || !pointer.current) return;
    lastSlice.current = s;
    animatePointer(pointer.current, { rotate: [-28, 0] }, { duration: 0.18, ease: "easeOut" });
  });

  const [wx0, wy0] = point(winner * slice, 103);
  const [wx1, wy1] = point((winner + 1) * slice, 103);

  return (
    <motion.div
      className="relative aspect-square w-full"
      initial={{ scale: 0, rotate: -200, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 140, damping: 14 }}
    >
      {/* Pointer (pivots at its base so ticks flick the tip) */}
      <div
        ref={pointer}
        style={{ transformOrigin: "50% 0%" }}
        className="absolute -top-1 left-1/2 z-10 -ml-[9px] border-x-[9px] border-t-14 border-x-transparent border-t-primary drop-shadow"
      />
      {/* Glow behind the wheel once it lands */}
      {stopped && (
        <motion.div
          className="absolute inset-0 rounded-full bg-primary/40 blur-xl"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: [0.9, 1.15, 1], opacity: [0, 1, 0.5] }}
          transition={{ duration: 0.7 }}
        />
      )}
      <motion.svg viewBox="-104 -104 208 208" className="relative size-full drop-shadow-md" style={{ rotate }}>
        <circle r="103" className="fill-primary" />
        {items.map((r, i) => {
          const [x0, y0] = point(i * slice);
          const [x1, y1] = point((i + 1) * slice);
          const mid = (i + 0.5) * slice;
          // Remainder keeps neighbouring slices (incl. last → first) from sharing a colour.
          const fill =
            SLICE_FILLS[(i === items.length - 1 && i % SLICE_FILLS.length === 0 ? 1 : i) % SLICE_FILLS.length];
          return (
            <g key={`${r.slug}-${i}`}>
              <motion.path
                d={`M0 0 L${x0} ${y0} A100 100 0 ${slice > 180 ? 1 : 0} 1 ${x1} ${y1} Z`}
                className={fill + " stroke-surface-container-lowest"}
                strokeWidth="1.5"
                animate={{ opacity: stopped && i !== winner ? 0.45 : 1 }}
                transition={{ duration: 0.4 }}
              />
              <text
                transform={`rotate(${mid - 90}) translate(58 0)`}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={items.length > 8 ? 7.5 : items.length > 6 ? 8.5 : 10}
                fontWeight={600}
                className="fill-on-surface"
              >
                {label(r.dish)}
              </text>
            </g>
          );
        })}
        {/* Winning slice: pulsing outline once the wheel stops */}
        {stopped && (
          <motion.path
            d={`M0 0 L${wx0} ${wy0} A103 103 0 ${slice > 180 ? 1 : 0} 1 ${wx1} ${wy1} Z`}
            fill="none"
            strokeWidth="4"
            strokeLinejoin="round"
            className="stroke-primary"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.4, 1] }}
            transition={{ duration: 0.9 }}
          />
        )}
        <circle r="14" className="fill-surface-container-lowest stroke-primary" strokeWidth="3" />
        <circle r="5" className="fill-primary" />
      </motion.svg>
    </motion.div>
  );
}

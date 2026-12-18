import type { Variants } from "motion/react";

export const panelVariants: Variants = {
  closed: { opacity: 0, y: -10, scaleY: 0.7 },
  open: {
    opacity: 1,
    y: 0,
    scaleY: 1,
    // Rows start while the panel is still opening, so it never sits there empty.
    transition: { type: "spring", stiffness: 420, damping: 30, delayChildren: 0.06, staggerChildren: 0.045 },
  },
  exit: { opacity: 0, y: -8, scaleY: 0.85, transition: { duration: 0.15, ease: "easeIn" } },
};

export const itemVariants: Variants = {
  closed: { opacity: 0, x: -28, y: 8 },
  open: {
    opacity: 1,
    x: 0,
    // Up past the line, then settle: with the stagger above this reads as a wave travelling down.
    y: [8, -5, 0],
    transition: {
      x: { type: "spring", stiffness: 360, damping: 24 },
      y: { duration: 0.5, times: [0, 0.55, 1], ease: "easeOut" },
      opacity: { duration: 0.2 },
    },
  },
};

"use client";
import type { ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { panelVariants } from "./variants";

type PanelProps = {
  open: boolean;
  className?: string;
  children: ReactNode;
  /** Render as a <ul> (e.g. a listbox) instead of a <div>. */
  list?: boolean;
  role?: string;
  "aria-label"?: string;
};

export default function DropPanel({ open, className, children, list, ...aria }: PanelProps) {
  const Tag = list ? motion.ul : motion.div;
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <Tag
            {...aria}
            variants={panelVariants}
            initial="closed"
            animate="open"
            exit="exit"
            style={{ originY: 0 }}
            className={className}
          >
            {children}
          </Tag>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

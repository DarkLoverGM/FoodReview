"use client";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { itemVariants } from "./variants";

/** Same entrance as DropItem, for non-list content (headers, footers) inside a panel. */
export default function DropBlock({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  );
}

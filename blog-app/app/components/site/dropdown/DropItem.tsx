"use client";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { itemVariants } from "./variants";

/** A row of a <DropPanel>; its entrance is driven by the panel's stagger. */
export default function DropItem({
  children,
  className,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  role?: string;
  "aria-selected"?: boolean;
}) {
  return (
    <motion.li variants={itemVariants} className={className} {...rest}>
      {children}
    </motion.li>
  );
}

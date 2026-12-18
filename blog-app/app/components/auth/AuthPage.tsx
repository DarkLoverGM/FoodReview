"use client";
import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

/**
 * Fades/slides the page content on route switches inside the auth layout (login ↔ register).
 * On the initial mount when entering the auth layout from the site, renders immediately
 * without the 150ms fade-in delay so the form is already visible during the ViewTransition.
 */
export default function AuthPage({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [prevPath, setPrevPath] = useState(pathname);
  const [hasNavigated, setHasNavigated] = useState(false);

  if (pathname !== prevPath) {
    setPrevPath(pathname);
    setHasNavigated(true);
  }

  const fromRight = pathname.endsWith("/register");
  return (
    <motion.div
      key={pathname}
      initial={hasNavigated ? { opacity: 0, x: fromRight ? 40 : -40 } : false}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: hasNavigated ? 0.15 : 0, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

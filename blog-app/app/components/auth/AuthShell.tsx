"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig, motion, type Transition } from "motion/react";
import AuthPage from "./AuthPage";

export { AuthPage };

const swap: Transition = { type: "spring", stiffness: 140, damping: 22, mass: 0.9 };

// Two-pane auth layout. The (auth) layout persists between /login and /register, so this
// component stays mounted: on /register the panes swap sides (form → right, photo → left)
// and `layout` animates each pane from its old spot to the new one.
export default function AuthShell({ form, aside }: { form: ReactNode; aside: ReactNode }) {
  const pathname = usePathname();
  const flipped = pathname.endsWith("/register");

  return (
    <MotionConfig reducedMotion="user">
      {/* Own opaque background + bottom shadow: during the open/close view transition this
          screen is snapshotted on its own and slides over the site, so it can't rely on <body>'s. */}
      <div className="grid min-h-dvh flex-1 overflow-hidden bg-surface shadow-[0_12px_40px_rgba(0,0,0,0.25)] lg:grid-cols-2">
        <motion.div layout transition={swap} className={flipped ? "lg:order-2" : "lg:order-1"}>
          {form}
        </motion.div>
        <motion.div
          layout
          transition={swap}
          className={`relative hidden lg:block ${flipped ? "lg:order-1" : "lg:order-2"}`}
        >
          {aside}
        </motion.div>
      </div>
    </MotionConfig>
  );
}

"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { DiceFaces05Icon } from "@hugeicons/core-free-icons";
import { useI18n } from "@/app/i18n/client";
import DishPicker from "./DishPicker";

// Mobile version of the sidebar picker: a pinging round button in the bottom-right corner.
// Tapping it dims the whole screen (black, 70%) and shows the picker in the middle.
export default function MobileDishPicker() {
  const { t } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // The picker navigates to the winning review: close once the route changes
  // (adjusting state during render, same pattern as the Header's mobile menu).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  // While open: Escape closes, and the page behind doesn't scroll.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <MotionConfig reducedMotion="user">
      {/* Floating trigger */}
      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t.banner.pickerTitle}
            aria-haspopup="dialog"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileTap={{ scale: 0.9 }}
            className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex size-14 items-center justify-center rounded-full bg-primary text-on-primary shadow-lg"
          >
            <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-primary opacity-60" />
            <HugeiconsIcon icon={DiceFaces05Icon} size={26} className="relative" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Full-screen dim + centred picker */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t.banner.pickerTitle}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/70 p-4"
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.6, opacity: 0, y: 40 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              // Clicks inside the picker must not reach the backdrop (which closes it).
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-md"
            >
              {/* Opens straight on the first question; the picker's own ✕ closes the whole overlay. */}
              <DishPicker autoStart onClose={() => setOpen(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

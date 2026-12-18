"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { useI18n } from "@/app/i18n/client";

const ROTATE_MS = 8000;
const rand = (n: number) => Math.floor(Math.random() * n);

// Top half of the sidebar banner: a random spot "ad" that rotates every few seconds.
// The pick happens after mount (never during render) so server and client HTML match.
export default function AdBanner() {
  const { t, content, href } = useI18n();
  const [ad, setAd] = useState<{ index: number; promo: number } | null>(null);

  useEffect(() => {
    const count = content.reviews.length;
    const pick = () =>
      setAd((prev) => {
        let index = rand(count);
        if (prev && count > 1) while (index === prev.index) index = rand(count);
        return { index, promo: rand(t.banner.promos.length) };
      });
    const first = setTimeout(pick, 0);
    const timer = setInterval(pick, ROTATE_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [content, t]);

  const review = ad ? content.reviews[ad.index] : null;

  return (
    <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl bg-surface-container shadow-md">
      <AnimatePresence initial={false}>
        {review && ad && (
          <motion.div
            key={review.slug}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <Link href={href(`/reviews/${review.slug}`)} className="group block size-full">
              <Image
                src={review.image}
                alt={review.dish}
                fill
                sizes="(min-width: 1024px) 25vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent" />
              <span className="absolute top-3 left-3 rounded-full bg-black/45 px-2 py-0.5 text-label-sm font-semibold tracking-wider text-white uppercase backdrop-blur">
                {t.banner.sponsored}
              </span>
              <motion.span
                initial={{ scale: 0, rotate: -12 }}
                animate={{ scale: 1, rotate: -6 }}
                transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.3 }}
                className="absolute top-3 right-3 rounded-full bg-secondary-container px-2.5 py-0.5 text-label-sm font-bold text-on-secondary-container shadow"
              >
                {t.banner.promos[ad.promo]}
              </motion.span>
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="font-heading text-headline-sm leading-tight">{review.spot}</p>
                <p className="mt-0.5 truncate text-body-md opacity-90">{review.dish}</p>
                <p className="mt-1 flex items-center gap-2 text-label-md opacity-80">
                  <span className="inline-flex items-center gap-1">
                    <HugeiconsIcon icon={StarIcon} size={13} fill="currentColor" className="text-star" />
                    {review.rating}
                  </span>
                  <span className="inline-flex min-w-0 items-center gap-1">
                    <HugeiconsIcon icon={Location01Icon} size={13} />
                    <span className="truncate">{review.neighborhood}</span>
                  </span>
                </p>
              </div>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

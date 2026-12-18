"use client";
import { motion } from "motion/react";
import { useI18n } from "@/app/i18n/client";
import { useReviewComments, useReviewRating } from "@/app/lib/useReaction";

/**
 * Real-time star rating + community review counter for ReviewHeader.
 * Stars fill proportionally to the live average (0%–100%), updating immediately
 * when the current user or anyone else posts a rated review over Socket.IO.
 */
export default function LiveRatingBadge({
  slug,
  baseRating,
  baseComments,
}: {
  slug: string;
  baseRating: number;
  baseComments: number;
}) {
  const { t } = useI18n();
  const rating = useReviewRating(slug, baseRating);
  const comments = useReviewComments(slug, baseComments);
  const fillPercent = Math.min(100, Math.max(0, (rating / 5) * 100));

  return (
    <span className="flex items-center gap-1.5 text-body-sm">
      <span className="relative inline-block leading-none tracking-tight select-none" aria-hidden>
        <span className="text-surface-container-highest">★★★★★</span>
        <span
          className="absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-star transition-[width] duration-300 ease-out"
          style={{ width: `${fillPercent}%` }}
        >
          ★★★★★
        </span>
      </span>
      <motion.strong
        key={rating.toFixed(1)}
        initial={{ scale: 1.2 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.25 }}
        className="text-on-surface"
      >
        {rating.toFixed(1)}
      </motion.strong>
      <span className="text-on-surface-variant">{t.review.communityLogs(comments)}</span>
    </span>
  );
}

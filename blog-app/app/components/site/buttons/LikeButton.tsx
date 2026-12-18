"use client";
import { HugeiconsIcon } from "@hugeicons/react";
import { FavouriteIcon } from "@hugeicons/core-free-icons";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useReaction, useReviewLikes } from "@/app/lib/useReaction";
import { useI18n } from "@/app/i18n/client";

export default function LikeButton({
  slug,
  baseCount,
  className,
}: {
  slug: string;
  baseCount: number;
  className?: string;
}) {
  const { active: liked, toggle: toggleLike } = useReaction("like", slug, baseCount);
  const count = useReviewLikes(slug, baseCount);
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={liked ? t.buttons.unlike : t.buttons.like}
      onClick={toggleLike}
      className={cn("flex items-center gap-1.5 transition-colors hover:text-primary", liked && "text-primary", className)}
    >
      <motion.span key={String(liked)} initial={{ scale: liked ? 1.3 : 1 }} animate={{ scale: 1 }} className="flex">
        <HugeiconsIcon icon={FavouriteIcon} size={18} fill={liked ? "currentColor" : "none"} />
      </motion.span>
      <span>{count}</span>
    </button>
  );
}

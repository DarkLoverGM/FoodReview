"use client";
import { HugeiconsIcon } from "@hugeicons/react";
import { ThumbsUpIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import type { ReviewComment } from "@/app/interface/Review";
import { useI18n } from "@/app/i18n/client";
import { useTasteStore } from "@/app/store/useTasteStore";
import { useReaction } from "@/app/lib/useReaction";

/** "Helpful" vote on a comment (signed-in users; guests are sent to log in). */
export default function HelpfulButton({
  comment,
  onGuest,
}: {
  comment: ReviewComment;
  onGuest: () => void;
}) {
  const { t } = useI18n();
  const user = useTasteStore((s) => s.user);
  const { active, toggle } = useReaction("helpful", comment.id);
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => (user ? toggle() : onGuest())}
      className={cn("flex items-center gap-1 hover:text-primary", active && "text-primary")}
    >
      <HugeiconsIcon icon={ThumbsUpIcon} size={16} />{" "}
      {t.discussion.helpfulCount(comment.helpful)}
    </button>
  );
}

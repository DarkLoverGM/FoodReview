"use client";
import { cn } from "@/lib/utils";
import { useReaction } from "@/app/lib/useReaction";
import { useI18n } from "@/app/i18n/client";

export default function FollowButton({ authorId, className }: { authorId: string; className?: string }) {
  const { active: following, toggle: toggleFollow } = useReaction("follow", authorId);
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-pressed={following}
      onClick={toggleFollow}
      className={cn(
        "rounded-lg px-3 py-1.5 text-label-md font-semibold transition-colors",
        following ? "bg-surface-container-high text-outline" : "bg-surface-container text-on-surface hover:bg-surface-container-high",
        className,
      )}
    >
      {following ? t.buttons.following : t.buttons.follow}
    </button>
  );
}

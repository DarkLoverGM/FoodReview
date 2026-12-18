"use client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Bookmark01Icon, BookmarkCheck01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useReaction } from "@/app/lib/useReaction";
import { useI18n } from "@/app/i18n/client";

export default function SaveButton({
  slug,
  className,
  withLabel = false,
  size = 18,
}: {
  slug: string;
  className?: string;
  withLabel?: boolean;
  size?: number;
}) {
  const { active: saved, toggle: toggleSave } = useReaction("save", slug);
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? t.buttons.unsaveLabel : t.buttons.saveLabel}
      onClick={toggleSave}
      className={cn(
        "flex items-center justify-center gap-1.5 transition-colors hover:text-primary",
        saved && "text-primary",
        className,
      )}
    >
      <HugeiconsIcon icon={saved ? BookmarkCheck01Icon : Bookmark01Icon} size={size} />
      {withLabel && <span>{saved ? t.buttons.saved : t.buttons.save}</span>}
    </button>
  );
}

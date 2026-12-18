"use client";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkBadge01Icon, Restaurant01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useReaction } from "@/app/lib/useReaction";
import { useI18n } from "@/app/i18n/client";

export default function AteHereButton({ slug }: { slug: string }) {
  const { active: visited, toggle: toggleVisited } = useReaction("visit", slug);
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-pressed={visited}
      onClick={toggleVisited}
      className={cn(
        "flex h-10 items-center gap-1.5 rounded-lg px-4 text-label-md font-semibold shadow-sm transition-colors",
        visited ? "bg-on-surface text-surface" : "bg-primary text-on-primary hover:bg-primary-container",
      )}
    >
      <HugeiconsIcon icon={visited ? CheckmarkBadge01Icon : Restaurant01Icon} size={18} />
      {visited ? t.buttons.logged : t.buttons.ateHere}
    </button>
  );
}

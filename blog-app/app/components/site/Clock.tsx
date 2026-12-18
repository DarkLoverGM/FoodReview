"use client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Clock01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useTasteStore } from "@/app/store/useTasteStore";
import { useI18n } from "@/app/i18n/client";
import { useCurrentSlot, useNow } from "./useNow";

const pad = (n: number) => String(n).padStart(2, "0");

/** Live HH:MM:SS clock with the current meal slot. Clicking it makes the feed follow the clock again. */
export default function Clock({ className }: { className?: string }) {
  const { t } = useI18n();
  const now = useNow();
  const slot = useCurrentSlot();
  const following = useTasteStore((s) => s.timeSlot === "now");
  const setTimeSlot = useTasteStore((s) => s.setTimeSlot);

  const d = now === null ? null : new Date(now);
  const time = d ? `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` : "--:--:--";

  return (
    <button
      type="button"
      onClick={() => setTimeSlot("now")}
      title={t.time.followClock}
      aria-label={`${t.time.clock}: ${time}. ${t.time.followClock}`}
      aria-pressed={following}
      className={cn(
        "flex h-11 shrink-0 items-center gap-2 rounded-lg border border-outline-variant/50 bg-surface px-3 transition-colors hover:bg-surface-container-low",
        className,
      )}
    >
      <HugeiconsIcon icon={Clock01Icon} size={18} className="text-primary" />
      <time dateTime={d?.toISOString()} className="font-mono text-title-md font-semibold text-on-surface tabular-nums" suppressHydrationWarning>
        {time}
      </time>
      {slot !== undefined && (
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-label-sm font-bold whitespace-nowrap",
            following ? "bg-primary-fixed text-on-primary-fixed" : "bg-surface-container text-on-surface-variant",
          )}
        >
          {slot ? t.time.slots[slot] : t.time.all}
        </span>
      )}
    </button>
  );
}

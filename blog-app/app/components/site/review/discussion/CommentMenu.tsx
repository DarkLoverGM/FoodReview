"use client";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Flag02Icon, Link01Icon, MoreHorizontalIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useI18n } from "@/app/i18n/client";
import { useDismiss } from "../../useDismiss";

/** "⋯" menu on a comment: copy a direct link to it, or report it (local only). */
export default function CommentMenu({
  id,
  reported,
  onReport,
}: {
  id: string;
  reported: boolean;
  onReport: () => void;
}) {
  const { t } = useI18n();
  const { open, setOpen, ref } = useDismiss();
  const [copied, setCopied] = useState(false);
  const item =
    "flex w-full items-center gap-2 px-3 py-2 text-left text-label-md font-semibold whitespace-nowrap transition-colors hover:bg-surface-container-low disabled:opacity-50";
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={t.discussion.moreOptions}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          setCopied(false);
          setOpen((o) => !o);
        }}
        className="rounded-md p-1 text-outline hover:bg-surface-container"
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} size={18} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 z-20 mt-1 min-w-44 overflow-hidden rounded-lg border border-outline-variant/40 bg-surface-container-lowest py-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            className={cn(item, copied ? "text-primary" : "text-on-surface-variant")}
            onClick={async () => {
              const url = `${window.location.origin}${window.location.pathname}#comment-${id}`;
              try {
                await navigator.clipboard.writeText(url);
              } catch {
                window.history.replaceState(window.history.state, "", `#comment-${id}`);
              }
              setCopied(true);
              setTimeout(() => setOpen(false), 900);
            }}
          >
            <HugeiconsIcon icon={Link01Icon} size={16} />
            {copied ? t.discussion.linkCopied : t.discussion.copyLink}
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={reported}
            className={cn(item, "text-destructive")}
            onClick={() => {
              onReport();
              setOpen(false);
            }}
          >
            <HugeiconsIcon icon={Flag02Icon} size={16} />
            {t.discussion.report}
          </button>
        </div>
      )}
    </div>
  );
}

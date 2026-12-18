"use client";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Share08Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useI18n } from "@/app/i18n/client";

// Uses the native share sheet when available, otherwise copies the link.
export default function ShareButton({
  path,
  title,
  withLabel = false,
  className,
}: {
  path: string;
  title: string;
  withLabel?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const { t, href } = useI18n();

  const share = async () => {
    const url = new URL(href(path), window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // user cancelled
      }
      return;
    }
    try {
      if (!navigator.clipboard) return;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked on insecure context or permission denied
    }
  };

  return (
    <button type="button" aria-label={t.buttons.share} onClick={share} className={cn("flex items-center gap-1.5 transition-colors hover:text-primary", className)}>
      <HugeiconsIcon icon={Share08Icon} size={18} />
      {(withLabel || copied) && <span>{copied ? t.buttons.linkCopied : t.buttons.share}</span>}
    </button>
  );
}

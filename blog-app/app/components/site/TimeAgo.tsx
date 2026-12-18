"use client";
import { useI18n } from "@/app/i18n/client";
import { timeAgo } from "@/app/lib/content";
import { useNow } from "./useNow";

/**
 * "5 minutes ago", filled in after hydration. Reading the clock while rendering would break the
 * prerender (Cache Components refuse Date.now() there), so the server output leaves it empty.
 */
export default function TimeAgo({ iso }: { iso: string }) {
  const { lang, t } = useI18n();
  const now = useNow();
  if (now === null) return null;
  return <>{timeAgo(iso, lang, t.discussion.justNow, now)}</>;
}

"use client";
import Link from "next/link";
import { useMemo } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Notification01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useTasteStore } from "@/app/store/useTasteStore";
import { useI18n } from "@/app/i18n/client";
import Avatar from "../Avatar";
import { useDismiss } from "../useDismiss";
import { DropBlock, DropItem, DropPanel, bubbleHover } from "../Dropdown";
import MemberNotifications from "../MemberNotifications";
import { HEADER_DROPDOWN_CLASS } from "./nav";

/**
 * Bell. Signed in: the user's own notifications (MemberNotifications). Guests: the latest community
 * reviews; the dot shows while any are unseen.
 */
export default function Notifications() {
  const user = useTasteStore((s) => s.user);
  const { t, href, content } = useI18n();
  const { open, setOpen, ref } = useDismiss();
  const seen = useTasteStore((s) => s.seenNotifications);
  const markSeen = useTasteStore((s) => s.markNotificationsSeen);
  const items = useMemo(
    () =>
      [...content.reviews]
        .sort((a, b) => a.recency - b.recency)
        .slice(0, 5)
        .map((r) => ({
          id: r.slug,
          review: r,
          hours: Math.floor(r.recency * 2),
        })),
    [content],
  );
  const unseen = items.filter((n) => !seen.includes(n.id));

  if (user) return <MemberNotifications />;
  return (
    <div ref={ref} className="relative hidden sm:block">
      <button
        type="button"
        aria-label={t.header.notifications}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
      >
        <HugeiconsIcon icon={Notification01Icon} size={24} />
        {unseen.length > 0 && (
          <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-surface-container-lowest" />
        )}
      </button>

      <DropPanel
        open={open}
        role="dialog"
        aria-label={t.header.notificationsTitle}
        className={cn(HEADER_DROPDOWN_CLASS, "w-80")}
      >
        <DropBlock className="flex items-center justify-between border-b border-outline-variant/30 px-4 py-3">
          <span className="text-title-md font-semibold text-on-surface">
            {t.header.notificationsTitle}
          </span>
          {unseen.length > 0 && (
            <button
              type="button"
              onClick={() => markSeen(items.map((n) => n.id))}
              className="text-label-sm font-bold text-primary hover:underline"
            >
              {t.header.markAllRead}
            </button>
          )}
        </DropBlock>
        <ul className="max-h-96 overflow-y-auto py-1">
          {items.map((n) => {
            const isNew = !seen.includes(n.id);
            return (
              <DropItem key={n.id}>
                <Link
                  {...bubbleHover}
                  href={href(`/reviews/${n.review.slug}`)}
                  onClick={() => {
                    markSeen([n.id]);
                    setOpen(false);
                  }}
                  className={cn(
                    "bubble flex items-start gap-3 px-4 py-2.5",
                    isNew && "bg-primary-fixed/30",
                  )}
                >
                  <Avatar author={n.review.author} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-body-sm text-on-surface">
                      {t.header.notifReviewed(n.review.author.name, n.review.dish)}
                    </span>
                    <span className="text-label-sm font-bold text-outline">
                      {n.review.spot} · {t.header.notifAgo(n.hours)}
                    </span>
                  </span>
                  {isNew && (
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                  )}
                </Link>
              </DropItem>
            );
          })}
        </ul>
        {unseen.length === 0 && (
          <DropBlock className="border-t border-outline-variant/30 px-4 py-2.5 text-center text-label-sm text-on-surface-variant">
            {t.header.noNotifications}
          </DropBlock>
        )}
      </DropPanel>
    </div>
  );
}

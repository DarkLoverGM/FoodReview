"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HugeiconsIcon } from "@hugeicons/react";
import { Notification01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useI18n } from "@/app/i18n/client";
import { markNotificationsRead } from "@/app/actions/interactions";
import { notificationsQuery } from "@/app/lib/queries";
import { enablePush, pushStatus, type PushStatus } from "@/app/lib/push";
import type { AppNotification, NotificationList } from "@/app/interface/Notification";
import Avatar from "./Avatar";
import TimeAgo from "./TimeAgo";
import { useDismiss } from "./useDismiss";
import { DropBlock, DropItem, DropPanel, bubbleHover } from "./Dropdown";

const dropdown =
  "absolute top-full right-0 z-50 mt-2 overflow-hidden rounded-xl border border-outline-variant/40 bg-surface-container-lowest shadow-lg";

const noSubscribe = () => () => {};

/** Marks the given notifications (all when undefined) read in a cached list. */
function markInList(list: NotificationList, ids?: number[]): NotificationList {
  const hit = (n: AppNotification) => !ids || ids.includes(n.id);
  const newlyRead = list.items.filter((n) => !n.read && hit(n)).length;
  return {
    items: list.items.map((n) => (hit(n) ? { ...n, read: true } : n)),
    unread: ids ? Math.max(0, list.unread - newlyRead) : 0,
  };
}

// Header bell for signed-in users: their real notifications (replies, comments on their reviews, new
// followers). Loaded with TanStack Query; new ones are pushed into the same cache over Socket.IO
// (RealtimeProvider); "read" is an optimistic mutation. The footer turns on FCM push for this browser.
export default function MemberNotifications() {
  const { t, href, lang } = useI18n();
  const { open, setOpen, ref } = useDismiss();
  const queryClient = useQueryClient();
  const { data, isError } = useQuery(notificationsQuery);
  const key = notificationsQuery.queryKey;

  const markRead = useMutation({
    mutationFn: async (ids?: number[]) => {
      const res = await markNotificationsRead(ids);
      if (!res.ok) throw new Error(res.error);
      return res.unread;
    },
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);
      queryClient.setQueryData(key, (cur) => cur && markInList(cur, ids));
      return { previous };
    },
    onError: (_err, _ids, ctx) => queryClient.setQueryData(key, ctx?.previous),
    onSuccess: (unread) => queryClient.setQueryData(key, (cur) => cur && { ...cur, unread }),
  });

  // Permission lives in the browser: read it after hydration (server snapshot = "unsupported")
  const browserPush = useSyncExternalStore(noSubscribe, pushStatus, () => "unsupported" as PushStatus);
  const [pushResult, setPushResult] = useState<PushStatus | "failed" | "pending" | null>(null);
  const push = pushResult ?? browserPush;

  const items = data?.items ?? [];
  const unread = data?.unread ?? 0;

  const text = (n: AppNotification) =>
    n.type === "reply"
      ? t.header.notifReply(n.actor.name)
      : n.type === "comment"
        ? t.header.notifComment(n.actor.name)
        : t.header.notifFollow(n.actor.name);

  const link = (n: AppNotification) =>
    n.reviewSlug
      ? href(`/reviews/${n.reviewSlug}${n.commentId ? `#comment-${n.commentId}` : ""}`)
      : href("/foodies");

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
        {unread > 0 && (
          <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-on-primary ring-2 ring-surface-container-lowest">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      <DropPanel open={open} role="dialog" aria-label={t.header.notificationsTitle} className={cn(dropdown, "w-80")}>
        <DropBlock className="flex items-center justify-between border-b border-outline-variant/30 px-4 py-3">
          <span className="text-title-md font-semibold text-on-surface">{t.header.notificationsTitle}</span>
          {unread > 0 && (
            <button
              type="button"
              onClick={() => markRead.mutate(undefined)}
              className="text-label-sm font-bold text-primary hover:underline"
            >
              {t.header.markAllRead}
            </button>
          )}
        </DropBlock>
        <ul className="max-h-96 overflow-y-auto py-1">
          {items.map((n) => (
            <DropItem key={n.id}>
              <Link
                {...bubbleHover}
                href={link(n)}
                onClick={() => {
                  if (!n.read) markRead.mutate([n.id]);
                  setOpen(false);
                }}
                className={cn("bubble flex items-start gap-3 px-4 py-2.5", !n.read && "bg-primary-fixed/30")}
              >
                <Avatar author={n.actor} size={36} />
                <span className="min-w-0 flex-1">
                  <span className="block text-body-sm text-on-surface">{text(n)}</span>
                  {n.excerpt && <span className="block truncate text-label-sm text-on-surface-variant">{n.excerpt}</span>}
                  <span className="text-label-sm font-bold text-outline">
                    <TimeAgo iso={n.createdAt} />
                  </span>
                </span>
                {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />}
              </Link>
            </DropItem>
          ))}
        </ul>
        {(items.length === 0 || isError) && (
          <DropBlock className="border-t border-outline-variant/30 px-4 py-2.5 text-center text-label-sm text-on-surface-variant">
            {isError ? t.header.notifLoadFailed : t.header.noNotifications}
          </DropBlock>
        )}
        {push !== "unsupported" && (
          <DropBlock className="border-t border-outline-variant/30 px-4 py-2.5 text-center text-label-sm">
            {push === "granted" ? (
              <span className="text-on-surface-variant">{t.header.push.enabled}</span>
            ) : push === "denied" ? (
              <span className="text-on-surface-variant">{t.header.push.denied}</span>
            ) : (
              <button
                type="button"
                disabled={push === "pending"}
                onClick={async () => {
                  setPushResult("pending");
                  setPushResult(await enablePush(lang));
                }}
                className="font-bold text-primary hover:underline disabled:opacity-60"
              >
                {push === "failed" ? t.header.push.failed : t.header.push.enable}
              </button>
            )}
          </DropBlock>
        )}
      </DropPanel>
    </div>
  );
}

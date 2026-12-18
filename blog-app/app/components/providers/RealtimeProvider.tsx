"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { io, type Socket } from "socket.io-client";
import { useTasteStore } from "@/app/store/useTasteStore";
import { notificationsQuery, sessionQuery, updateFeedReview, type FeedPage } from "@/app/lib/queries";
import type { AppNotification, NotificationList } from "@/app/interface/Notification";
import { useI18n } from "@/app/i18n/client";
import { syncPush } from "@/app/lib/push";

// One Socket.IO connection to the API for the whole site (njs RealtimeGateway).
//  - Opens once the session is known, and again when the user signs in / out (their private room changes).
//  - The handshake carries a short-lived socket token from /api/socket-token, fetched again on every
//    reconnect (the session JWT itself never reaches browser JS).
//  - Server events feed the TanStack Query cache: notifications, session lists; review pages subscribe
//    to their own room with useSocket() (see Discussion.tsx).

const SocketContext = createContext<Socket | null>(null);

/** The live socket, or null while it isn't open yet. */
export const useSocket = () => useContext(SocketContext);

type SocketConfig = { url: string; token: string | null };

async function socketConfig(): Promise<SocketConfig> {
  const res = await fetch("/api/socket-token", { cache: "no-store" });
  if (!res.ok) throw new Error(`socket-token ${res.status}`);
  return res.json() as Promise<SocketConfig>;
}

export default function RealtimeProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { lang } = useI18n();
  const user = useTasteStore((s) => s.user);
  // undefined = session not loaded yet: wait, so we connect once with the right identity
  const identity = user === undefined ? undefined : (user?.id ?? null);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (identity === undefined) return;
    let cancelled = false;
    let s: Socket | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    void socketConfig()
      .then(({ url, token }) => {
        if (cancelled) return;
        let first: string | null | undefined = token;
        s = io(url, {
          transports: ["websocket", "polling"],
          // Called before each (re)connection: use the token we have, then fetch a fresh one each time
          auth: (cb) => {
            if (first !== undefined) {
              cb({ token: first });
              first = undefined;
              return;
            }
            socketConfig()
              .then((c) => cb({ token: c.token }))
              .catch(() => cb({}));
          },
        });
        // Rejected token (expired between fetch and handshake): the server hangs up; retry with a new one
        s.on("disconnect", (reason) => {
          if (reason === "io server disconnect" && !cancelled) {
            clearTimeout(retryTimer);
            retryTimer = setTimeout(() => {
              if (!cancelled) s?.connect();
            }, 2_000);
          }
        });
        s.on("session:changed", () => void queryClient.invalidateQueries({ queryKey: sessionQuery.queryKey }));
        s.on("review:like", (e: { slug: string; likes: number }) => {
          useTasteStore.getState().setLikeCount(e.slug, e.likes);
          queryClient.setQueriesData<InfiniteData<FeedPage>>({ queryKey: ["feed"] }, (cur) =>
            updateFeedReview(cur, e.slug, { likes: e.likes }),
          );
        });
        s.on("review:comments", (e: { slug: string; comments: number }) => {
          useTasteStore.getState().setCommentCount(e.slug, e.comments);
          queryClient.setQueriesData<InfiniteData<FeedPage>>({ queryKey: ["feed"] }, (cur) =>
            updateFeedReview(cur, e.slug, { comments: e.comments }),
          );
        });
        s.on("review:rating", (e: { slug: string; rating: number }) => {
          useTasteStore.getState().setRating(e.slug, e.rating);
          queryClient.setQueriesData<InfiniteData<FeedPage>>({ queryKey: ["feed"] }, (cur) =>
            updateFeedReview(cur, e.slug, { rating: e.rating }),
          );
        });
        s.on("notification:new", (n: AppNotification) => {
          queryClient.setQueryData<NotificationList>(notificationsQuery.queryKey, (cur) =>
            cur && !cur.items.some((x) => x.id === n.id)
              ? { items: [n, ...cur.items].slice(0, 30), unread: cur.unread + 1 }
              : cur,
          );
          // Not loaded yet (bell never opened): the badge query refetches it
          if (!queryClient.getQueryData(notificationsQuery.queryKey))
            void queryClient.invalidateQueries({ queryKey: notificationsQuery.queryKey });
        });
        setSocket(s);
      })
      .catch((err) => console.warn("Realtime connection unavailable:", err));

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
      s?.disconnect();
      setSocket(null);
    };
  }, [identity, queryClient]);

  // Signed in: keep this browser's push registration current (only if push was already allowed)
  useEffect(() => {
    if (identity) void syncPush(lang);
  }, [identity, lang]);

  // Click on a system notification while a tab is open: the push worker asks that tab to navigate
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMessage = (e: MessageEvent<{ type?: string; url?: string }>) => {
      if (e.data?.type === "push:open" && e.data.url?.startsWith("/")) router.push(e.data.url);
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [router]);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
}

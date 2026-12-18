// FCM web push service worker (registered by app/lib/push.ts, scope /firebase-cloud-messaging-push-scope).
// The API sends data-only messages { title, body, link, tag } (njs FirebaseService.send), so this worker
// builds the notification itself and doesn't need the Firebase SDK.

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    return;
  }
  const data = payload.data || payload.notification || {};
  if (!data.title) return;

  event.waitUntil(
    (async () => {
      // A visible tab already shows it live (Socket.IO): no system notification on top of it
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      if (windows.some((c) => c.visibilityState === "visible")) return;
      await self.registration.showNotification(data.title, {
        body: data.body || "",
        tag: data.tag || undefined,
        icon: "/favicon.ico",
        data: { link: data.link || "/" },
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link = (event.notification.data && event.notification.data.link) || "/";
  event.waitUntil(
    (async () => {
      const url = new URL(link, self.location.origin);
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const tab = windows.find((c) => new URL(c.url).origin === url.origin);
      if (!tab) return self.clients.openWindow(url.href);
      // The worker doesn't control the pages (narrow scope), so the tab navigates itself
      // (listener in app/components/providers/RealtimeProvider.tsx)
      await tab.focus();
      tab.postMessage({ type: "push:open", url: url.pathname + url.search + url.hash });
    })(),
  );
});

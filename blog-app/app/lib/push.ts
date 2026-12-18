"use client";
import { registerPushToken, unregisterPushToken } from "@/app/actions/interactions";
import { getFirebaseApp, pushConfigured, VAPID_KEY } from "./firebase";

// FCM web push. The token is tied to this browser + the service worker in public/firebase-messaging-sw.js;
// the API stores it per user and pushes to it (njs NotificationService).

/** Last token sent to the API, so logging out can unregister it without asking FCM again. */
const STORAGE_KEY = "tw_push_token";
const SW_URL = "/firebase-messaging-sw.js";
/** Firebase's own scope: the worker only handles pushes and never controls the site's pages. */
const SW_SCOPE = "/firebase-cloud-messaging-push-scope";

export type PushStatus = "unsupported" | "default" | "granted" | "denied";

export function pushStatus(): PushStatus {
  if (!pushConfigured || typeof window === "undefined") return "unsupported";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

const store = {
  get: () => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  },
  set: (token: string | null) => {
    try {
      if (token) localStorage.setItem(STORAGE_KEY, token);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* private mode: nothing to remember */
    }
  },
};

async function fcmToken() {
  const { getMessaging, getToken, isSupported } = await import("firebase/messaging");
  if (!(await isSupported())) return null;
  const registration = await navigator.serviceWorker.register(SW_URL, { scope: SW_SCOPE });
  return getToken(getMessaging(await getFirebaseApp()), { vapidKey: VAPID_KEY, serviceWorkerRegistration: registration });
}

/** Gets this browser's token (it can rotate) and hands it to the API. Needs permission already granted. */
async function register(lang: string) {
  const token = await fcmToken();
  if (!token) return false;
  const res = await registerPushToken(token, lang);
  if (res.ok) store.set(token);
  return res.ok;
}

/** Click on "turn on push notifications": asks permission (must run from a user gesture). */
export async function enablePush(lang: string): Promise<PushStatus | "failed"> {
  if (pushStatus() === "unsupported") return "unsupported";
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission;
  try {
    return (await register(lang)) ? "granted" : "failed";
  } catch (err) {
    console.error(err);
    return "failed";
  }
}

/** After sign-in / on load: refresh the registration if push was already allowed. */
export async function syncPush(lang: string) {
  if (pushStatus() !== "granted") return;
  try {
    await register(lang);
  } catch (err) {
    console.error(err);
  }
}

/** Before logging out: stop pushes to this browser for this account. */
export async function disablePush() {
  const token = store.get();
  if (!token) return;
  store.set(null);
  await unregisterPushToken(token).catch(() => undefined);
  try {
    const { deleteToken, getMessaging } = await import("firebase/messaging");
    await deleteToken(getMessaging(await getFirebaseApp()));
  } catch {
    /* already gone */
  }
}

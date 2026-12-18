"use client";
import type { FirebaseApp } from "firebase/app";

// Firebase web SDK (client only): Google sign-in (Firebase Auth / OAuth2) and FCM web push.
// Config comes from NEXT_PUBLIC_FIREBASE_* (Firebase console -> Project settings -> Your apps -> Web app);
// it's public by design. Without it the Google button is disabled and push is hidden.
// The SDK modules are imported lazily so pages that never use them don't download them.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
};

/** Web push key pair (Firebase console -> Cloud Messaging -> Web Push certificates). */
export const VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY ?? "";

export const firebaseConfigured = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);
export const pushConfigured = firebaseConfigured && Boolean(config.messagingSenderId && VAPID_KEY);

export async function getFirebaseApp(): Promise<FirebaseApp> {
  const { getApps, initializeApp } = await import("firebase/app");
  return getApps()[0] ?? initializeApp(config);
}

/** Starts downloading the auth SDK early, so the popup still opens within the click's user activation. */
export function preloadFirebaseAuth() {
  if (firebaseConfigured) void Promise.all([getFirebaseApp(), import("firebase/auth")]);
}

/**
 * Google sign-in popup -> Firebase ID token for our API. Firebase's own session is dropped right away:
 * the site keeps its own (httpOnly cookie). Returns null when the user closed the popup.
 */
export async function googleIdToken(): Promise<string | null> {
  const { getAuth, GoogleAuthProvider, signInWithPopup, signOut } = await import("firebase/auth");
  const auth = getAuth(await getFirebaseApp());
  try {
    const cred = await signInWithPopup(auth, new GoogleAuthProvider());
    const token = await cred.user.getIdToken();
    await signOut(auth);
    return token;
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return null;
    throw err;
  }
}

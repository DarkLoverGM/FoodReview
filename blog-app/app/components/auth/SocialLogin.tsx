"use client";
import { useActionState, useEffect, useState, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { GoogleIcon } from "@hugeicons/core-free-icons";
import { useI18n } from "@/app/i18n/client";
import { initialAuthState } from "@/app/interface/Auth";
import { loginWithGoogle } from "@/app/actions/auth";
import { firebaseConfigured, googleIdToken, preloadFirebaseAuth } from "@/app/lib/firebase";
import Notice from "./Notice";

/**
 * "Continue with Google": Google OAuth2 popup through Firebase Auth, then the loginWithGoogle Server
 * Action trades the Firebase ID token for our own session cookie and redirects like a password login.
 * Disabled when NEXT_PUBLIC_FIREBASE_* isn't configured.
 */
export default function SocialLogin() {
  const { t, lang } = useI18n();
  const [state, action] = useActionState(loginWithGoogle, initialAuthState);
  const [pending, startTransition] = useTransition();
  const [popupError, setPopupError] = useState(false);

  // Load the SDK before the click, so the popup opens within the click's user activation
  useEffect(preloadFirebaseAuth, []);

  const signIn = () => {
    setPopupError(false);
    startTransition(async () => {
      let idToken: string | null;
      try {
        idToken = await googleIdToken();
      } catch (err) {
        console.error(err);
        setPopupError(true);
        return;
      }
      if (!idToken) return; // popup closed
      const form = new FormData();
      form.set("idToken", idToken);
      form.set("lang", lang);
      form.set("next", new URLSearchParams(window.location.search).get("next") ?? "");
      // Updates after an await need their own transition
      startTransition(() => action(form));
    });
  };

  const error = popupError ? "googleFailed" : state.formError;
  return (
    <>
      <div className="my-5 flex items-center gap-3 text-label-sm font-bold text-outline uppercase">
        <span className="h-px flex-1 bg-outline-variant/50" />
        {t.auth.or}
        <span className="h-px flex-1 bg-outline-variant/50" />
      </div>
      {error && (
        <div className="mb-3">
          <Notice tone="error">{t.auth.errors[error]}</Notice>
        </div>
      )}
      <button
        type="button"
        onClick={signIn}
        disabled={!firebaseConfigured || pending}
        aria-busy={pending}
        title={firebaseConfigured ? undefined : t.auth.socialSoon}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-outline-variant/60 bg-surface-container-lowest text-title-md font-semibold text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-60"
      >
        <HugeiconsIcon icon={GoogleIcon} size={20} />
        {pending ? t.auth.pending : t.auth.google}
      </button>
    </>
  );
}

"use client";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { useI18n } from "@/app/i18n/client";
import { subscribeNewsletter } from "@/app/actions/interactions";

// Weekly digest sign-up: validates the email, then saves it through the API (POST /newsletter).
export default function NewsletterForm() {
  const { t, lang } = useI18n();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "invalid" | "pending" | "failed" | "done">("idle");

  if (status === "done") {
    return (
      <p role="status" className="flex items-center gap-2 rounded-lg bg-secondary-fixed px-3 py-2.5 text-body-sm font-semibold text-on-secondary-fixed">
        <HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} />
        {t.footer.subscribed}
      </p>
    );
  }

  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        if (status === "pending") return;
        const value = email.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return setStatus("invalid");
        setStatus("pending");
        try {
          const res = await subscribeNewsletter(value, lang);
          setStatus(res.ok ? "done" : res.error === "invalid" ? "invalid" : "failed");
        } catch {
          setStatus("failed");
        }
      }}
    >
      <div className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "invalid" || status === "failed") setStatus("idle");
          }}
          placeholder={t.footer.emailPlaceholder}
          aria-label={t.footer.emailLabel}
          aria-invalid={status === "invalid"}
          className="h-10 flex-1 rounded-lg border border-outline-variant/50 bg-surface px-3 text-body-sm focus:border-primary focus:outline-none aria-invalid:border-destructive"
        />
        <button
          type="submit"
          disabled={status === "pending"}
          className="h-10 rounded-lg bg-on-surface px-4 text-title-md font-semibold text-surface transition-colors hover:bg-on-surface/85 disabled:opacity-60"
        >
          {t.footer.subscribe}
        </button>
      </div>
      {(status === "invalid" || status === "failed") && (
        <p role="alert" className="mt-1.5 text-label-sm font-semibold text-destructive">
          {status === "invalid" ? t.footer.invalidEmail : t.footer.subscribeFailed}
        </p>
      )}
    </form>
  );
}

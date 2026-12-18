"use client";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { useI18n } from "@/app/i18n/client";

/** Submit button that disables itself while the Server Action runs. Must sit inside the <form>. */
export default function SubmitButton({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-title-md font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-wait disabled:opacity-70"
    >
      {pending && (
        <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-on-primary/40 border-t-on-primary" />
      )}
      {pending ? t.auth.pending : children}
    </button>
  );
}

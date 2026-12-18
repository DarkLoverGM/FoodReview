"use client";
import { useId, type ComponentProps, type ReactNode } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/app/i18n/client";
import type { AuthErrorCode } from "@/app/interface/Auth";

const inputClass =
  "h-12 w-full rounded-lg border border-outline-variant/60 bg-surface pl-11 text-body-md text-on-surface transition-colors placeholder:text-outline focus:border-primary focus:bg-surface-container-lowest focus:outline-none aria-invalid:border-destructive";

export type FieldProps = Omit<ComponentProps<"input">, "id"> & {
  label: string;
  icon: IconSvgElement;
  error?: AuthErrorCode;
  /** Extra content on the label row (e.g. "Forgot password?"). */
  aside?: ReactNode;
  /** Button inside the input, on the right (e.g. show/hide password). */
  trailing?: ReactNode;
};

export default function Field({ label, icon, error, aside, trailing, className, ...input }: FieldProps) {
  const { t } = useI18n();
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-label-md font-semibold text-on-surface">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        <HugeiconsIcon
          icon={icon}
          size={20}
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-outline"
        />
        <input
          id={id}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? errorId : undefined}
          {...input}
          className={cn(inputClass, trailing ? "pr-12" : "pr-3")}
        />
        {trailing}
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-label-sm font-semibold text-destructive">
          {t.auth.errors[error]}
        </p>
      )}
    </div>
  );
}

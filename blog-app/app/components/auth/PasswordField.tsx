"use client";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { useI18n } from "@/app/i18n/client";
import Field, { type FieldProps } from "./Field";

/** Password input with a show/hide toggle. */
export default function PasswordField(props: Omit<FieldProps, "type" | "trailing">) {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  return (
    <Field
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t.auth.hidePassword : t.auth.showPassword}
          aria-pressed={visible}
          className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-md text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
        >
          <HugeiconsIcon icon={visible ? ViewOffSlashIcon : ViewIcon} size={18} />
        </button>
      }
    />
  );
}

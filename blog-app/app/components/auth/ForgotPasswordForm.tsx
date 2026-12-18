"use client";
import Link from "next/link";
import { useActionState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { forgotPassword } from "@/app/actions/auth";
import { initialAuthState } from "@/app/interface/Auth";
import { useI18n } from "@/app/i18n/client";
import { Field, Notice, SubmitButton } from "./fields";

export default function ForgotPasswordForm() {
  const { t, href } = useI18n();
  const [state, action] = useActionState(forgotPassword, initialAuthState);

  return (
    <>
      <form action={action} noValidate className="flex flex-col gap-4">
        {state.formError && <Notice tone="error">{t.auth.errors[state.formError]}</Notice>}
        {state.status === "success" && <Notice tone="success">{t.auth.forgot.sent}</Notice>}

        <Field
          label={t.auth.email}
          icon={Mail01Icon}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder={t.auth.emailPlaceholder}
          defaultValue={state.values?.email}
          error={state.fieldErrors?.email}
          required
        />

        <SubmitButton>{t.auth.forgot.submit}</SubmitButton>
      </form>

      <Link
        href={href("/login")}
        className="mx-auto mt-6 flex w-fit items-center gap-1 text-body-sm font-semibold text-primary hover:underline"
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
        {t.auth.forgot.backToLogin}
      </Link>
    </>
  );
}

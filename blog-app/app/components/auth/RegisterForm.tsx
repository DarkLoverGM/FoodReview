"use client";
import Link from "next/link";
import { useActionState } from "react";
import { LockPasswordIcon, Mail01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { register } from "@/app/actions/auth";
import { initialAuthState } from "@/app/interface/Auth";
import { useI18n } from "@/app/i18n/client";
import { Field, Notice, PasswordField, SocialLogin, SubmitButton, withRedirect } from "./fields";

export default function RegisterForm() {
  const { t, href, lang } = useI18n();
  const [state, action] = useActionState(register, initialAuthState);
  const errors = state.fieldErrors ?? {};

  return (
    <>
      <form action={withRedirect(action, lang)} noValidate className="flex flex-col gap-4">
        {state.formError && <Notice tone="error">{t.auth.errors[state.formError]}</Notice>}

        <Field
          label={t.auth.name}
          icon={UserIcon}
          name="name"
          autoComplete="nickname"
          placeholder={t.auth.namePlaceholder}
          defaultValue={state.values?.name}
          error={errors.name}
          required
          minLength={2}
          maxLength={50}
        />
        <Field
          label={t.auth.email}
          icon={Mail01Icon}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder={t.auth.emailPlaceholder}
          defaultValue={state.values?.email}
          error={errors.email}
          required
        />
        <PasswordField
          label={t.auth.password}
          icon={LockPasswordIcon}
          name="password"
          autoComplete="new-password"
          placeholder={t.auth.passwordPlaceholder}
          error={errors.password}
          required
          minLength={8}
          maxLength={100}
        />
        <PasswordField
          label={t.auth.confirmPassword}
          icon={LockPasswordIcon}
          name="confirmPassword"
          autoComplete="new-password"
          error={errors.confirmPassword}
          required
        />

        <SubmitButton>{t.auth.register.submit}</SubmitButton>
        <p className="text-center text-label-sm text-on-surface-variant">{t.auth.terms}</p>
      </form>

      <SocialLogin />

      <p className="mt-6 text-center text-body-sm text-on-surface-variant">
        {t.auth.register.hasAccount}{" "}
        <Link href={href("/login")} className="font-semibold text-primary hover:underline">
          {t.auth.register.toLogin}
        </Link>
      </p>
    </>
  );
}

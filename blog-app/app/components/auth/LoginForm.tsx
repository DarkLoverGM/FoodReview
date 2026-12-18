"use client";
import Link from "next/link";
import { useActionState } from "react";
import { LockPasswordIcon, Mail01Icon } from "@hugeicons/core-free-icons";
import { login } from "@/app/actions/auth";
import { initialAuthState } from "@/app/interface/Auth";
import { useI18n } from "@/app/i18n/client";
import { Field, Notice, PasswordField, SocialLogin, SubmitButton, withRedirect } from "./fields";

export default function LoginForm() {
  const { t, href, lang } = useI18n();
  const [state, action] = useActionState(login, initialAuthState);
  const errors = state.fieldErrors ?? {};

  return (
    <>
      <form action={withRedirect(action, lang)} noValidate className="flex flex-col gap-4">
        {state.formError && <Notice tone="error">{t.auth.errors[state.formError]}</Notice>}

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
          autoComplete="current-password"
          error={errors.password}
          required
          aside={
            <Link href={href("/forgot-password")} className="text-label-sm font-semibold text-primary hover:underline">
              {t.auth.login.forgot}
            </Link>
          }
        />
        <label className="flex cursor-pointer items-center gap-2 text-body-sm text-on-surface-variant">
          <input type="checkbox" name="remember" className="size-4 accent-primary" />
          {t.auth.remember}
        </label>

        <SubmitButton>{t.auth.login.submit}</SubmitButton>
      </form>

      <SocialLogin />

      <p className="mt-6 text-center text-body-sm text-on-surface-variant">
        {t.auth.login.noAccount}{" "}
        <Link href={href("/register")} className="font-semibold text-primary hover:underline">
          {t.auth.login.toRegister}
        </Link>
      </p>
    </>
  );
}

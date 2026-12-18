import type { Dictionary } from "@/app/i18n/dictionaries/en";

/** Error codes returned by the auth Server Actions; the forms translate them via `t.auth.errors[code]`. */
export type AuthErrorCode = keyof Dictionary["auth"]["errors"];

export type AuthField = "name" | "email" | "password" | "confirmPassword";

/** State shared by every auth form (`useActionState`). */
export type AuthState = {
  status: "idle" | "error" | "success";
  /** Per-field errors, shown under each input. */
  fieldErrors?: Partial<Record<AuthField, AuthErrorCode>>;
  /** Form-level error (e.g. wrong credentials from the API). */
  formError?: AuthErrorCode;
  /** Non-secret values echoed back so the form keeps them after a failed submit (never passwords). */
  values?: { name?: string; email?: string };
};

export const initialAuthState: AuthState = { status: "idle" };

"use server";
import { redirect } from "next/navigation";
import type { AuthErrorCode, AuthField, AuthState } from "@/app/interface/Auth";
import type { SessionUser } from "@/app/interface/Session";
import { hasLocale, localeHref } from "@/app/i18n/config";
import { ApiError, apiSend } from "@/app/lib/api";
import { clearSessionToken, setSessionToken } from "@/app/lib/session";

// Auth Server Actions: validate the form, call the njs API (/auth/...), keep the returned JWT in an
// httpOnly cookie (app/lib/session.ts) and redirect. They return error *codes*; the client forms
// translate them (see t.auth.errors).

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

type AuthResponse = { token: string; expiresIn: number; user: SessionUser };

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

/** 429 from the API's rate limiter -> its own message; anything else is "unknown". */
const apiErrorCode = (err: unknown): AuthErrorCode =>
  err instanceof ApiError && err.status === 429 ? "tooManyRequests" : "unknown";

function fail(fieldErrors: Partial<Record<AuthField, AuthErrorCode>>, values: AuthState["values"]): AuthState {
  return { status: "error", fieldErrors, values };
}

/** Where to go after signing in: the `next` field (same-site path only) or the feed of the form's locale. */
function destination(formData: FormData) {
  const next = text(formData, "next");
  if (next.startsWith("/") && !next.startsWith("//")) return next;
  const lang = text(formData, "lang");
  return localeHref(hasLocale(lang) ? lang : "en", "/");
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = text(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const remember = formData.get("remember") === "on";
  const values = { email };

  const errors: Partial<Record<AuthField, AuthErrorCode>> = {};
  if (!EMAIL_RE.test(email)) errors.email = "emailInvalid";
  if (!password) errors.password = "passwordRequired";
  if (Object.keys(errors).length) return fail(errors, values);

  try {
    const res = await apiSend<AuthResponse>("/auth/login", { body: { email, password, remember } });
    await setSessionToken(res.token, res.expiresIn, remember);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return { status: "error", formError: "invalidCredentials", values };
    return { status: "error", formError: apiErrorCode(err), values };
  }
  redirect(destination(formData)); // throws: keep it outside try/catch
}

/**
 * "Continue with Google": the browser signed in with Google through Firebase Auth and sends its ID
 * token; the API verifies it and returns our own session (same cookie as a password login).
 * FormData: idToken, remember ("on"), lang, next.
 */
export async function loginWithGoogle(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const idToken = text(formData, "idToken");
  const remember = formData.get("remember") === "on";
  if (!idToken) return { status: "error", formError: "googleFailed" };
  try {
    const res = await apiSend<AuthResponse>("/auth/firebase", { body: { idToken, remember } });
    await setSessionToken(res.token, res.expiresIn, remember);
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 503)) return { status: "error", formError: "googleFailed" };
    return { status: "error", formError: apiErrorCode(err) };
  }
  redirect(destination(formData));
}

export async function register(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const name = text(formData, "name");
  const email = text(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  const values = { name, email };

  const errors: Partial<Record<AuthField, AuthErrorCode>> = {};
  if (name.length < 2 || name.length > 50) errors.name = "nameRequired";
  if (!EMAIL_RE.test(email)) errors.email = "emailInvalid";
  if (password.length < MIN_PASSWORD || password.length > 100) errors.password = "passwordShort";
  else if (password !== confirmPassword) errors.confirmPassword = "passwordMismatch";
  if (Object.keys(errors).length) return fail(errors, values);

  try {
    const res = await apiSend<AuthResponse>("/auth/register", { body: { name, email, password } });
    await setSessionToken(res.token, res.expiresIn, false);
  } catch (err) {
    if (err instanceof ApiError && err.status === 409) return { status: "error", fieldErrors: { email: "emailTaken" }, values };
    return { status: "error", formError: apiErrorCode(err), values };
  }
  redirect(destination(formData));
}

export async function forgotPassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = text(formData, "email").toLowerCase();
  const values = { email };
  if (!EMAIL_RE.test(email)) return fail({ email: "emailInvalid" }, values);

  try {
    // The API answers "success" for unknown emails too, so the form can't be used to probe accounts.
    await apiSend("/auth/forgot-password", { body: { email } });
  } catch (err) {
    return { status: "error", formError: apiErrorCode(err), values };
  }
  return { status: "success", values };
}

export async function logout() {
  await clearSessionToken();
}

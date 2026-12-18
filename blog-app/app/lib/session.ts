import { cookies } from "next/headers";

// The njs JWT lives in an httpOnly cookie: client JS never sees it; Server Actions and the
// /api/session Route Handler read it and pass it to the API as a Bearer token.
const SESSION_COOKIE = "tw_session";

export async function getSessionToken() {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/** `persist`: keep the cookie for `maxAgeSeconds` ("Remember me"); otherwise it ends with the browser session. */
export async function setSessionToken(token: string, maxAgeSeconds: number, persist: boolean) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
    path: "/",
    ...(persist && { maxAge: maxAgeSeconds }),
  });
}

export async function clearSessionToken() {
  (await cookies()).delete(SESSION_COOKIE);
}

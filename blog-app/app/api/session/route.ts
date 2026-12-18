import { NextResponse } from "next/server";
import { ApiError, apiSend } from "@/app/lib/api";
import { clearSessionToken, getSessionToken } from "@/app/lib/session";
import type { SessionResponse, SessionState, SessionUser } from "@/app/interface/Session";

// GET /api/session -> the signed-in user and their likes / saves / ... (or { user: null }).
// Read by the client store on load (app/store/StoreHydrator.tsx); the token itself stays in the httpOnly cookie.
export async function GET() {
  const token = await getSessionToken();
  if (!token) return NextResponse.json<SessionResponse>({ user: null });
  try {
    const me = await apiSend<{ user: SessionUser; state: SessionState }>("/auth/me", { method: "GET", token });
    return NextResponse.json<SessionResponse>(me);
  } catch (err) {
    // Expired / invalid token: drop it and continue as a guest
    if (err instanceof ApiError && err.status === 401) {
      await clearSessionToken();
      return NextResponse.json<SessionResponse>({ user: null });
    }
    throw err;
  }
}

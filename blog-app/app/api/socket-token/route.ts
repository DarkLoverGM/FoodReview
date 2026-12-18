import { NextResponse } from "next/server";
import { ApiError, apiSend } from "@/app/lib/api";
import { getSessionToken } from "@/app/lib/session";

// GET /api/socket-token -> { url, token } for opening the Socket.IO connection to the API.
// The session JWT stays in its httpOnly cookie: the browser only gets a 10-minute token that the
// API accepts for the socket handshake and refuses on every HTTP route. Guests get token: null.
// SOCKET_URL is read at request time, so the same build works locally and in Docker.
export async function GET() {
  const url = process.env.SOCKET_URL ?? "http://localhost:3001";
  const session = await getSessionToken();
  if (!session) return NextResponse.json({ url, token: null });
  try {
    const { token } = await apiSend<{ token: string }>("/auth/socket-token", { method: "GET", token: session });
    return NextResponse.json({ url, token });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return NextResponse.json({ url, token: null });
    throw err;
  }
}

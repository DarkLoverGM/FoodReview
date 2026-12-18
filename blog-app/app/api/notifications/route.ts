import { NextResponse } from "next/server";
import { ApiError, apiSend } from "@/app/lib/api";
import { getSessionToken } from "@/app/lib/session";
import type { NotificationList } from "@/app/interface/Notification";

// GET /api/notifications -> the signed-in user's latest notifications (TanStack Query, header bell).
export async function GET() {
  const token = await getSessionToken();
  if (!token) return NextResponse.json({ message: "Not signed in" }, { status: 401 });
  try {
    return NextResponse.json(await apiSend<NotificationList>("/auth/me/notifications", { method: "GET", token }));
  } catch (err) {
    if (err instanceof ApiError) return NextResponse.json({ message: err.message }, { status: err.status });
    throw err;
  }
}

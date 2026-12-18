import { NextResponse, type NextRequest } from "next/server";
import { ApiError, apiSend } from "@/app/lib/api";
import type { FeedPage } from "@/app/lib/queries";

// GET /api/feed?lang&sort&cursor&limit&spot&area&slot&category&minRating&price&maxDistance&q&exclude
// -> one page of the filtered review feed (the API validates the parameters). Used by ReviewFeed (useInfiniteQuery).
export async function GET(req: NextRequest) {
  try {
    const page = await apiSend<FeedPage>(`/content/feed?${req.nextUrl.searchParams}`, { method: "GET" });
    return NextResponse.json(page);
  } catch (err) {
    if (err instanceof ApiError) return NextResponse.json({ message: err.message }, { status: err.status });
    throw err;
  }
}

import { NextResponse, type NextRequest } from "next/server";
import { ApiError, apiSend } from "@/app/lib/api";
import { hasLocale } from "@/app/i18n/config";
import type { ReviewComment } from "@/app/interface/Review";

// GET /api/reviews/:slug/comments?lang=vi -> the review's full discussion, fresh from the API.
// Used by QuickViewComments and Discussion (TanStack Query) to load all comments and catch up on reconnect.
export async function GET(req: NextRequest, ctx: RouteContext<"/api/reviews/[slug]/comments">) {
  const { slug } = await ctx.params;
  const langParam = req.nextUrl.searchParams.get("lang");
  const lang = hasLocale(langParam) ? langParam : "en";
  try {
    const comments = await apiSend<ReviewComment[]>(`/content/reviews/${encodeURIComponent(slug)}/comments?lang=${lang}`, {
      method: "GET",
    });
    return NextResponse.json(comments);
  } catch (err) {
    if (err instanceof ApiError) return NextResponse.json({ message: err.message }, { status: err.status });
    throw err;
  }
}

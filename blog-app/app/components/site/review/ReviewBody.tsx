"use client";
// Client Component because the expanded quick view (QuickView.tsx) renders it too.
import type { Review } from "@/app/interface/Review";
import Scorecard from "./Scorecard";
import Article from "./Article";

export default function ReviewBody({ review }: { review: Review }) {
  return (
    <>
      {review.detail && <Scorecard review={review} />}
      <Article review={review} />
    </>
  );
}

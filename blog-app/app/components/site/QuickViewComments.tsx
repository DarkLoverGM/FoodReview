"use client";
import { useQuery } from "@tanstack/react-query";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Comment01Icon, ThumbsUpIcon } from "@hugeicons/core-free-icons";
import type { Review } from "@/app/interface/Review";
import { commentsQuery } from "@/app/lib/queries";
import { useI18n } from "@/app/i18n/client";
import Avatar from "./Avatar";
import TimeAgo from "./TimeAgo";

const PREVIEW_LIMIT = 5;

export default function QuickViewComments({
  review,
  commentCount,
  onOpenDiscussion,
}: {
  review: Review;
  commentCount: number;
  onOpenDiscussion: () => void;
}) {
  const { t, lang } = useI18n();
  const initialComments = [...(review.threads ?? []), ...(review.detail?.discussion ?? [])];
  const { data: comments = initialComments } = useQuery({
    ...commentsQuery(lang, review.slug),
    initialData: initialComments,
    initialDataUpdatedAt: 0,
    staleTime: 30_000,
    refetchOnMount: "always",
  });

  const preview = comments.slice(0, PREVIEW_LIMIT);

  return (
    <div className="border-t border-outline-variant/30 pt-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-title-md font-semibold text-on-surface">
          <HugeiconsIcon icon={Comment01Icon} size={17} className="text-primary" />
          {t.quickView.commentsHeading}
        </h3>
        <button
          type="button"
          onClick={onOpenDiscussion}
          className="inline-flex items-center gap-1 text-label-md font-semibold text-primary hover:underline"
        >
          {preview.length > 0 ? t.quickView.viewAllComments(commentCount) : t.quickView.writeComment}
          <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
        </button>
      </div>

      {preview.length === 0 ? (
        <p className="rounded-xl bg-surface-container-low p-3 text-body-sm text-on-surface-variant">
          {t.discussion.noReviews}
        </p>
      ) : (
        <ul className="space-y-2.5">
          {preview.map((c) => (
            <li key={c.id} className="rounded-xl bg-surface-container-low p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <Avatar author={c.author} size={24} />
                  <span className="truncate text-label-md font-semibold text-on-surface">{c.author.name}</span>
                  <span className="truncate text-label-sm text-outline">
                    {c.meta ? (
                      c.meta
                    ) : c.createdAt ? (
                      <>
                        <TimeAgo iso={c.createdAt} />
                        {c.rating ? ` • ${t.discussion.rated(c.rating.toFixed(1))}` : ""}
                      </>
                    ) : null}
                  </span>
                </div>
                {c.helpful > 0 && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-label-sm font-semibold text-on-surface-variant">
                    <HugeiconsIcon icon={ThumbsUpIcon} size={13} /> {c.helpful}
                  </span>
                )}
              </div>
              <p className="line-clamp-2 text-body-sm text-on-surface-variant">{c.content}</p>
              {c.replies && c.replies.length > 0 && (
                <button
                  type="button"
                  onClick={onOpenDiscussion}
                  className="mt-1.5 text-label-sm font-semibold text-primary hover:underline"
                >
                  {t.discussion.repliesCount(c.replies.length)}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

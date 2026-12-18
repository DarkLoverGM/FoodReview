"use client";
import { HugeiconsIcon } from "@hugeicons/react";
import { BulbIcon, QuoteDownIcon } from "@hugeicons/core-free-icons";
import type { Review } from "@/app/interface/Review";
import Avatar from "../Avatar";
import { FollowButton } from "../ToggleButtons";
import { Panel, RichText } from "../ui";
import { useI18n } from "@/app/i18n/client";

export default function Article({ review }: { review: Review }) {
  const { t } = useI18n();
  const d = review.detail;
  const [first, second, ...rest] = d?.body ?? [];
  return (
    <Panel className="p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/30 pb-6">
        <div className="flex items-center gap-3">
          <Avatar author={review.author} size={48} />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-title-lg font-semibold text-on-surface">{review.author.name}</h3>
              {d && (
                <span className="rounded-full bg-primary-fixed px-2 py-0.5 text-label-sm font-bold text-on-primary-fixed">
                  {t.review.topCritic}
                </span>
              )}
            </div>
            <p className="text-label-sm font-bold text-outline">
              {review.author.title ?? t.common.verifiedDiner}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {d?.tastedOn && <span className="text-label-sm font-bold text-outline">{t.review.tastedOn(d.tastedOn)}</span>}
          <FollowButton authorId={review.author.id} />
        </div>
      </div>

      <div className="space-y-5 text-body-md text-on-surface-variant md:text-body-lg">
        {d ? (
          <>
            {first && <p><RichText text={first} /></p>}
            {second && <p><RichText text={second} /></p>}
            <blockquote className="rounded-r-xl border-l-4 border-primary bg-surface-container-low p-5">
              <div className="flex gap-3">
                <HugeiconsIcon icon={QuoteDownIcon} size={28} className="shrink-0 text-primary" />
                <div>
                  <p className="mb-2 font-heading text-headline-sm font-semibold text-on-surface italic">
                    &ldquo;{d.pullQuote}&rdquo;
                  </p>
                  <cite className="text-label-md font-semibold text-on-surface-variant not-italic">
                    {t.review.dispatch(review.author.name)}
                  </cite>
                </div>
              </div>
            </blockquote>
            {rest.map((p) => (
              <p key={p.slice(0, 24)}><RichText text={p} /></p>
            ))}

            <div className="rounded-xl border border-secondary-container/40 bg-secondary-fixed/40 p-5">
              <div className="mb-3 flex items-center gap-2 text-title-md font-semibold text-on-secondary-fixed">
                <HugeiconsIcon icon={BulbIcon} size={20} className="text-secondary" />
                <h4>{t.review.proTips}</h4>
              </div>
              <ul className="list-disc space-y-2 pl-5 text-body-md text-on-surface">
                {d.tips.map((tip) => (
                  <li key={tip.title}>
                    <strong className="font-semibold">{tip.title}:</strong> {tip.text}
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : (
          <>
            <p className="font-heading text-headline-sm text-on-surface italic">&ldquo;{review.quote}&rdquo;</p>
            {review.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {review.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-surface-container px-2.5 py-1 text-label-sm font-bold text-on-surface-variant"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            {review.quickScores && (
              <div className="grid max-w-sm grid-cols-3 gap-2 rounded-xl bg-surface-container-low p-3 text-center">
                {(["taste", "value", "vibe"] as const).map((k) => (
                  <div key={k}>
                    <span className="block text-label-sm font-bold text-outline">{t.common[k]}</span>
                    <span className="text-title-lg font-semibold text-primary">{review.quickScores![k].toFixed(1)}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Panel>
  );
}

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, ArrowUpRight01Icon, CheckmarkBadge01Icon, Clock01Icon, Location01Icon } from "@hugeicons/core-free-icons";
import type { Review } from "@/app/interface/Review";
import ShareButton from "../ShareButton";
import { LikeButton, SaveButton } from "../ToggleButtons";
import AteHereButton from "./AteHereButton";
import LiveRatingBadge from "./LiveRatingBadge";
import { getI18n } from "@/app/i18n/server";

const actionBtn =
  "flex h-10 items-center gap-1.5 rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 text-label-md font-semibold text-on-surface transition-colors hover:bg-surface-container-low";

export default async function ReviewHeader({ review }: { review: Review }) {
  const { t, href } = await getI18n();
  const d = review.detail;
  return (
    <div className="mb-6">
      <nav aria-label={t.review.breadcrumb} className="mb-4 flex flex-wrap items-center gap-1 text-label-md font-semibold text-on-surface-variant">
        <Link href={href("/")} className="hover:text-primary">{t.review.feed}</Link>
        <HugeiconsIcon icon={ArrowRight01Icon} size={14} className="text-outline" />
        <Link href={href("/spots")} className="hover:text-primary">{t.meta.spots}</Link>
        <HugeiconsIcon icon={ArrowRight01Icon} size={14} className="text-outline" />
        {review.spotSlug ? (
          <Link href={href(`/spots/${review.spotSlug}`)} className="hover:text-primary">{review.spot}</Link>
        ) : (
          <span>{review.spot}</span>
        )}
        <HugeiconsIcon icon={ArrowRight01Icon} size={14} className="text-outline" />
        <span aria-current="page" className="text-on-surface">{review.dish}</span>
      </nav>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {d?.highlights.map((h, i) => (
              <span
                key={h}
                className={
                  i === 0
                    ? "rounded-full bg-primary-fixed px-2.5 py-1 text-label-sm font-bold text-on-primary-fixed"
                    : "rounded-full bg-secondary-fixed px-2.5 py-1 text-label-sm font-bold text-on-secondary-fixed"
                }
              >
                {h}
              </span>
            ))}
            {review.author.verified && (
              <span className="inline-flex items-center gap-1 text-label-sm font-bold text-tertiary">
                <HugeiconsIcon icon={CheckmarkBadge01Icon} size={14} /> {t.review.verifiedDispatch}
              </span>
            )}
          </div>

          <h1 className="mb-3 font-heading text-[32px] leading-tight font-bold tracking-tight text-on-surface md:text-headline-lg">
            {review.dish}{" "}
            {d?.nativeName && <span className="font-heading text-headline-sm font-semibold text-outline italic">({d.nativeName})</span>}
          </h1>

          <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            {review.spotSlug ? (
              <Link
                href={href(`/spots/${review.spotSlug}`)}
                className="inline-flex items-center gap-1 text-title-lg font-semibold text-primary hover:underline"
              >
                {review.spot}
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} />
              </Link>
            ) : (
              <span className="text-title-lg font-semibold text-primary">{review.spot}</span>
            )}
            <span className="size-1 rounded-full bg-outline-variant" />
            <LiveRatingBadge
              slug={review.slug}
              baseRating={review.rating}
              baseComments={d?.totalLogs ?? review.comments}
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body-sm text-on-surface-variant">
            <span className="flex items-center gap-1">
              <HugeiconsIcon icon={Location01Icon} size={16} className="text-primary" />
              {d?.address ?? review.neighborhood}
            </span>
            <span className="size-1 rounded-full bg-outline-variant" />
            <a href="#map-section" className="font-semibold text-primary hover:underline">{t.review.viewOnMap}</a>
            {d?.hours[0] && (
              <>
                <span className="size-1 rounded-full bg-outline-variant" />
                <span className="flex items-center gap-1">
                  <HugeiconsIcon icon={Clock01Icon} size={16} /> {d.hours[0]}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LikeButton slug={review.slug} baseCount={review.likes} className={actionBtn} />
          <SaveButton slug={review.slug} withLabel className={actionBtn} />
          <ShareButton path={`/reviews/${review.slug}`} title={review.dish} withLabel className={actionBtn} />
          <AteHereButton slug={review.slug} />
        </div>
      </div>
    </div>
  );
}

"use client";
// Client Component because the expanded quick view (QuickView.tsx) renders it too.
import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { SecurityCheckIcon } from "@hugeicons/core-free-icons";
import type { Review } from "@/app/interface/Review";
import { Meter, Panel } from "../ui";
import { useI18n } from "@/app/i18n/client";
import { useTasteStore } from "@/app/store/useTasteStore";
import LocationPanel from "./LocationPanel";

export { LocationPanel };

const meterColors = ["bg-primary", "bg-primary-container", "bg-tertiary", "bg-secondary-container"];
const NEARBY_COUNT = 3;

export default function DetailSidebar({
  review,
  onSelectReview,
  showLocation = true,
}: {
  review: Review;
  /** The review page shows location in its own tab, so it turns this off. */
  showLocation?: boolean;
  /** When set (quick view), clicking a nearby item calls this instead of navigating to its page. */
  onSelectReview?: (slug: string) => void;
}) {
  const { t, href, content } = useI18n();
  const ratings = useTasteStore((s) => s.ratings);
  // Other reviews, closest first.
  const nearby = content.reviews
    .filter((r) => r.slug !== review.slug)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, NEARBY_COUNT);
  const d = review.detail;

  return (
    <aside className="flex flex-col gap-6">
      {showLocation && <LocationPanel review={review} />}

      {d?.tasteProfile && d.tasteProfile.length > 0 && (
        <Panel>
          <h4 className="mb-4 text-title-lg font-semibold text-on-surface">{t.review.tasteProfile}</h4>
          <div className="space-y-4">
            {d.tasteProfile.map((tp, i) => (
              <div key={tp.label}>
                <div className="mb-1.5 flex justify-between text-label-md font-semibold">
                  <span className="text-on-surface">{tp.label}</span>
                  <span className="text-on-surface-variant">{tp.text} ({tp.value}%)</span>
                </div>
                <Meter value={tp.value} className={meterColors[i % meterColors.length]} />
              </div>
            ))}
          </div>
        </Panel>
      )}

      <Panel>
        <h4 className="mb-4 text-title-lg font-semibold text-on-surface">{t.review.moreNearby}</h4>
        <ul className="space-y-3">
          {nearby.map((r) => {
            const item = (
              <>
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg">
                  <Image src={r.image} alt={r.dish} fill sizes="64px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h5 className="truncate text-title-md font-semibold text-on-surface">{r.dish}</h5>
                    <span className="shrink-0 text-label-sm font-bold text-secondary">{(ratings[r.slug] ?? r.rating).toFixed(1)} ★</span>
                  </div>
                  <p className="truncate text-label-sm text-on-surface-variant">{r.spot} • {r.neighborhood}</p>
                  <span className="text-label-sm font-bold text-primary">{t.common.kmAway(r.distanceKm)}</span>
                </div>
              </>
            );
            const itemClass = "flex w-full gap-3 rounded-xl p-1.5 text-left transition-colors hover:bg-surface-container-low";
            return (
              <li key={r.slug}>
                {onSelectReview ? (
                  // Inside the quick view: swap the review in place instead of navigating.
                  <button type="button" onClick={() => onSelectReview(r.slug)} className={itemClass}>
                    {item}
                  </button>
                ) : (
                  <Link href={href(`/reviews/${r.slug}`)} className={itemClass}>
                    {item}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </Panel>

      <div className="flex gap-3 rounded-2xl border border-tertiary/20 bg-tertiary-fixed/40 p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-tertiary text-on-primary">
          <HugeiconsIcon icon={SecurityCheckIcon} size={20} />
        </span>
        <div>
          <p className="text-title-md font-semibold text-on-tertiary-fixed">{t.review.pledge}</p>
          <p className="text-label-sm text-on-surface-variant">{t.review.pledgeText}</p>
        </div>
      </div>
    </aside>
  );
}

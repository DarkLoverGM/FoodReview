"use client";
import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location01Icon, StarIcon } from "@hugeicons/core-free-icons";
import type { Review } from "@/app/interface/Review";
import { useI18n } from "@/app/i18n/client";
import { sorters } from "@/app/lib/queries";
import { useTasteStore } from "@/app/store/useTasteStore";

const COUNT = 6;

// "Top Rated Dishes" on the home page (anchor #top-rated): follows the header location picker
// and uses the same Bayesian rating ranking as /search?sort=rating.
export default function TopRated({ exclude }: { exclude?: string }) {
  const { t, href, content } = useI18n();
  const location = useTasteStore((s) => s.location);
  const ratings = useTasteStore((s) => s.ratings);
  const commentCounts = useTasteStore((s) => s.commentCounts);
  const top: Review[] = content.reviews
    .filter((r) => (!exclude || r.slug !== exclude) && (location === "all" || r.area === location))
    .map((r) => ({
      ...r,
      rating: ratings[r.slug] ?? r.rating,
      comments: commentCounts[r.slug] ?? r.comments,
    }))
    .sort(sorters.rating)
    .slice(0, COUNT);

  return (
    <section id="top-rated" aria-labelledby="top-rated-title" className="scroll-mt-28 rounded-2xl bg-surface-container-lowest p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="top-rated-title" className="font-heading text-headline-sm text-on-surface">{t.topRated.title}</h2>
            {location !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-md bg-primary-fixed px-2 py-0.5 text-label-sm font-bold text-on-primary-fixed">
                <HugeiconsIcon icon={Location01Icon} size={12} />
                {t.header.location.areas[location]}
              </span>
            )}
          </div>
          <p className="text-label-sm font-bold text-outline">{t.topRated.text}</p>
        </div>
        <Link href={href("/search?sort=rating")} className="text-label-md font-semibold text-primary hover:underline">
          {t.topRated.viewAll}
        </Link>
      </div>
      {top.length === 0 ? (
        <p className="rounded-xl bg-surface-container-low p-6 text-center text-body-sm text-on-surface-variant">
          {t.feed.emptyTitle}
        </p>
      ) : (
        <ol className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
          {top.map((r, i) => (
            <li key={r.slug}>
              <Link
                href={href(`/reviews/${r.slug}`)}
                className="group flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-surface-container-low"
              >
                <span className="w-5 shrink-0 text-center text-title-lg font-semibold text-outline">{i + 1}</span>
                <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
                  <Image src={r.image} alt="" fill sizes="56px" className="object-cover transition-transform group-hover:scale-105" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-title-md font-semibold text-on-surface group-hover:text-primary">{r.dish}</p>
                  <p className="flex items-center gap-1 truncate text-label-sm text-on-surface-variant">
                    <HugeiconsIcon icon={StarIcon} size={12} fill="currentColor" className="shrink-0 text-star" />
                    <strong className="text-on-surface">{r.rating.toFixed(1)}</strong>
                    <span className="truncate">· {r.spot}</span>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

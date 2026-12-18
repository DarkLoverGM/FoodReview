"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { FavouriteIcon, StarIcon } from "@hugeicons/core-free-icons";
import { useI18n } from "@/app/i18n/client";
import { useTasteStore } from "@/app/store/useTasteStore";

const COUNT = 6;

// Fills the gap between the ad and the dish picker. It is a flex-1 / min-h-0 slot, so when the
// picker grows upward this list simply gets shorter (the bottom fades out instead of clipping hard).
export default function TrendingSpots() {
  const { t, content, href } = useI18n();
  const user = useTasteStore((s) => s.user);
  const liked = useTasteStore((s) => s.liked);
  const likeCounts = useTasteStore((s) => s.likeCounts);
  const ratings = useTasteStore((s) => s.ratings);
  const top = useMemo(
    () => [...content.reviews].sort((a, b) => b.likes - a.likes).slice(0, COUNT),
    [content],
  );

  return (
    <section className="relative min-h-0 grow basis-0 overflow-hidden rounded-2xl bg-surface-container-lowest p-4 shadow-sm mask-b-from-80% max-lg:hidden">
      <h3 className="text-title-md font-semibold text-on-surface">{t.banner.trendingTitle}</h3>
      <p className="mb-3 text-label-sm font-bold text-outline">{t.banner.trendingText}</p>
      <ol className="space-y-1">
        {top.map((r, i) => (
          <li key={r.slug}>
            <Link
              href={href(`/reviews/${r.slug}`)}
              className="flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-surface-container-low"
            >
              <span className="w-4 shrink-0 text-center text-title-md font-semibold text-outline">{i + 1}</span>
              <span className="relative size-11 shrink-0 overflow-hidden rounded-lg">
                <Image src={r.image} alt={r.dish} fill sizes="44px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-md font-semibold text-on-surface">{r.dish}</span>
                <span className="flex items-center gap-2 text-label-sm text-on-surface-variant">
                  <span className="truncate">{r.spot}</span>
                  <span className="inline-flex shrink-0 items-center gap-0.5">
                    <HugeiconsIcon icon={StarIcon} size={12} fill="currentColor" className="text-star" />
                    {(ratings[r.slug] ?? r.rating).toFixed(1)}
                  </span>
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 text-label-sm font-bold text-primary">
                <HugeiconsIcon icon={FavouriteIcon} size={13} />
                {(likeCounts[r.slug] ?? r.likes) + (user === null && liked.includes(r.slug) ? 1 : 0)}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

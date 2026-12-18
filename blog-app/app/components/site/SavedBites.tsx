"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useI18n } from "@/app/i18n/client";
import { useTasteStore } from "@/app/store/useTasteStore";
import ReviewCard from "./ReviewCard";

// Wait for the persisted store to load from localStorage before deciding the list is empty.
function useHydrated() {
  return useSyncExternalStore(
    (cb) => useTasteStore.persist.onFinishHydration(cb),
    () => useTasteStore.persist.hasHydrated(),
    () => false,
  );
}

export default function SavedBites() {
  const hydrated = useHydrated();
  const saved = useTasteStore((s) => s.saved);
  const { t, href, content } = useI18n();
  const items = content.reviews.filter((r) => saved.includes(r.slug));

  if (!hydrated) {
    return <div className="h-40 animate-pulse rounded-2xl bg-surface-container-low" />;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest p-10 text-center">
        <p className="mb-1 font-heading text-headline-sm text-on-surface">{t.saved.emptyTitle}</p>
        <p className="mb-4 text-body-sm text-on-surface-variant">{t.saved.emptyText}</p>
        <Link href={href("/")} className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-title-md font-semibold text-on-primary">
          {t.saved.explore}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((r) => (
        <ReviewCard key={r.slug} review={r} />
      ))}
    </div>
  );
}

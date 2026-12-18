"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  BreadIcon,
  Cancel01Icon,
  Clock01Icon,
  Coffee01Icon,
  DrinkIcon,
  FilterHorizontalIcon,
  Leaf01Icon,
  Moon02Icon,
  Navigation03Icon,
  NoodlesIcon,
  PizzaIcon,
  Restaurant01Icon,
  StarIcon,
  Sun03Icon,
  SunriseIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { MEAL_SLOTS, type Category, type MealSlot, type PriceLevel, type Review } from "@/app/interface/Review";
import { useTasteStore } from "@/app/store/useTasteStore";
import { useDebouncedQuery } from "./useDebouncedQuery";
import ReviewCard from "./ReviewCard";
import QuickView from "./QuickView";
import { useDragScroll } from "./useDragScroll";
import { cleanFeedParams, feedQuery, firstFeedPage, sorters, type SortKey } from "@/app/lib/queries";
import { useCurrentSlot } from "./useNow";
import { useI18n } from "@/app/i18n/client";

const categoryIcons: Record<Category | "all", { icon: IconSvgElement; color: string }> = {
  all: { icon: Restaurant01Icon, color: "" },
  pizza: { icon: PizzaIcon, color: "text-primary" },
  noodles: { icon: NoodlesIcon, color: "text-secondary" },
  wine: { icon: DrinkIcon, color: "text-tertiary" },
  bakery: { icon: BreadIcon, color: "text-secondary" },
  street: { icon: Moon02Icon, color: "text-primary" },
  vegetarian: { icon: Leaf01Icon, color: "text-on-secondary-container" },
};

const slotIcons: Record<MealSlot, IconSvgElement> = {
  morning: SunriseIcon,
  noon: Sun03Icon,
  afternoon: Coffee01Icon,
  evening: Moon02Icon,
};

export type { SortKey };

const noSubscribe = () => () => {};
const DEFAULT_DISTANCE = 10;
/** Pages loaded by scrolling alone; after that a "Load more" button takes over, so the footer stays reachable. */
const AUTO_LOADS = 3;

const distances = [1, 3, 5, 10];
const pill = "flex items-center gap-1.5 rounded-lg bg-surface-container px-3 py-1.5 text-label-md font-semibold transition-colors hover:bg-surface-container-high";

// Paged feed (TanStack useInfiniteQuery): the API filters, sorts and pages (GET /content/feed through
// /api/feed); scrolling near the end loads the next page. `reviews` (from the server render) only builds
// the first page for the prerendered HTML; the query starts after hydration (it would read the clock otherwise).
export default function ReviewFeed({
  reviews,
  initialSort = "trending",
  initialSpot = null,
  filters = true,
  exclude,
}: {
  reviews: Review[];
  /** Leave this review out (the home page shows it above the feed) */
  exclude?: string;
  initialSort?: SortKey;
  /** Show only this spot's reviews (e.g. /search?spot=...). Can be cleared from the feed. */
  initialSpot?: string | null;
  /** false = plain feed (no filter UI, nothing filtered) with a link to the results page. */
  filters?: boolean;
}) {
  // Debounced + normalized: typing in the header no longer re-renders/resets the feed per keystroke.
  // The plain feed (filters=false) ignores the search entirely, so it must not even listen to it.
  const query = useDebouncedQuery(filters);
  const location = useTasteStore((s) => s.location);
  const timeSlot = useTasteStore((s) => s.timeSlot);
  const setTimeSlot = useTasteStore((s) => s.setTimeSlot);
  // "now" follows the clock; before hydration (undefined) or late at night (null) it shows everything.
  const currentSlot = useCurrentSlot();
  const activeSlot: MealSlot | "all" = timeSlot === "now" ? (currentSlot ?? "all") : timeSlot;
  const { t, content, href, lang } = useI18n();
  const [category, setCategory] = useState<Category | "all">("all");
  const [minRating, setMinRating] = useState(false);
  const [price, setPrice] = useState<PriceLevel | null>(null);
  const [maxDistance, setMaxDistance] = useState(DEFAULT_DISTANCE);
  const [sort, setSort] = useState<SortKey>(initialSort);
  const [spot, setSpot] = useState(initialSpot);
  // Quick view (same idea as selectedIndex / containerRef in app/components/card/card.tsx)
  const [selected, setSelected] = useState<{ slug: string; openComments?: boolean } | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeQuickView = useCallback(() => setSelected(null), []);
  const ribbonRef = useDragScroll<HTMLDivElement>();
  const slotsRef = useDragScroll<HTMLDivElement>();

  // The filters are the query key: any change starts over at the first page.
  // The plain feed (filters=false) still follows the header location picker (typing in search does not reset it).
  const params = cleanFeedParams(
    filters
      ? {
          sort,
          exclude,
          // A specific spot (from ?spot=) wins over the header location.
          spot: spot ?? undefined,
          area: !spot && location !== "all" ? location : undefined,
          slot: activeSlot === "all" ? undefined : activeSlot,
          category: category === "all" ? undefined : category,
          minRating,
          price: price ?? undefined,
          maxDistance,
          q: query,
        }
      : {
          sort,
          exclude,
          area: location !== "all" ? location : undefined,
        },
  );
  // What the server rendered with: no clock (slot), no persisted location, no search yet
  const startParams = cleanFeedParams(
    filters ? { sort: initialSort, exclude, spot: initialSpot ?? undefined, maxDistance: DEFAULT_DISTANCE } : { sort: initialSort, exclude },
  );
  const isStart = JSON.stringify(params) === JSON.stringify(startParams);

  // false while prerendering / hydrating: TanStack would otherwise read the time to check staleness
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const feed = useInfiniteQuery({
    ...feedQuery(lang, params),
    enabled: hydrated,
    // updatedAt 0: refreshed in the background right after hydration
    ...(isStart && { initialData: { pages: [firstFeedPage(reviews, params)], pageParams: [0] }, initialDataUpdatedAt: 0 }),
    // Keep the old cards on screen while a new filter combination loads
    placeholderData: keepPreviousData,
  });
  const shown = feed.data?.pages.flatMap((p) => p.items) ?? [];
  const total = feed.data?.pages[0]?.total ?? 0;
  const hasMore = feed.hasNextPage;
  const loading = feed.isFetchingNextPage || (feed.isPending && feed.fetchStatus === "fetching");
  const settled = !feed.isPending && !feed.isPlaceholderData;
  // First page + AUTO_LOADS scroll loads; counted per filter combination (a new key starts with 1 page)
  const autoLoad = (feed.data?.pages.length ?? 0) <= AUTO_LOADS;

  // Infinite scroll: load the next page when the sentinel gets near the viewport (only while autoLoad).
  // Re-created after every page, so it fires again if the sentinel is still on screen.
  const sentinelRef = useRef<HTMLDivElement>(null);
  const { fetchNextPage, isFetchingNextPage } = feed;
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hydrated || !hasMore || !autoLoad || isFetchingNextPage) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        void fetchNextPage();
      },
      { rootMargin: "0px 0px 400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hydrated, hasMore, autoLoad, isFetchingNextPage, fetchNextPage, shown.length]);

  const nextDistance = () => setMaxDistance((d) => distances[(distances.indexOf(d) + 1) % distances.length]);
  const clearSpotParam = () => {
    const qs = new URLSearchParams(window.location.search);
    if (!qs.has("spot")) return;
    qs.delete("spot");
    const nextUrl = qs.toString() ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(window.history.state, "", nextUrl);
  };
  const selectedReview = selected
    ? (shown.find((r) => r.slug === selected.slug) ?? reviews.find((r) => r.slug === selected.slug) ?? null)
    : null;

  return (
    <div className="flex flex-col gap-4">
      {!filters && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-heading text-headline-sm text-on-surface">{t.feed.latest}</p>
            {location !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-md bg-primary-fixed px-2 py-0.5 text-label-sm font-bold text-on-primary-fixed">
                <HugeiconsIcon icon={Navigation03Icon} size={12} />
                {t.header.location.areas[location]}
              </span>
            )}
          </div>
          <Link
            href={href("/search")}
            className="flex shrink-0 items-center gap-1.5 rounded-lg bg-on-surface px-4 py-2 text-label-md font-semibold text-surface transition-colors hover:bg-on-surface/90"
          >
            <HugeiconsIcon icon={FilterHorizontalIcon} size={16} />
            {t.feed.openFilters}
          </Link>
        </div>
      )}

      {filters && (
      <>
      {/* Meal time slots: "Now" follows the clock and picks the current slot automatically */}
      <div ref={slotsRef} role="group" aria-label={t.time.label} className="scrollbar-none cursor-grab -mx-1 flex items-center gap-2 overflow-x-auto px-1 pt-1.5 pb-1">
        <button
          type="button"
          aria-pressed={timeSlot === "now"}
          onClick={() => setTimeSlot("now")}
          title={t.time.followClock}
          className={cn(
            "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-label-md font-bold transition-colors",
            timeSlot === "now" ? "bg-primary text-on-primary" : "bg-surface-container-lowest text-primary shadow-sm hover:bg-surface-container",
          )}
        >
          <HugeiconsIcon icon={Clock01Icon} size={16} />
          {t.time.now}
        </button>
        <span aria-hidden className="h-6 w-px shrink-0 bg-outline-variant/50" />
        {(["all", ...MEAL_SLOTS] as const).map((slot) => {
          const key = slot === "all" ? "all" : slot.key;
          const active = activeSlot === key;
          const isCurrent = key !== "all" && currentSlot === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setTimeSlot(key)}
              className={cn(
                "relative flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-label-md font-semibold transition-colors",
                active ? "bg-on-surface text-surface" : "bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container",
              )}
            >
              {slot === "all" ? (
                t.time.all
              ) : (
                <>
                  <HugeiconsIcon icon={slotIcons[slot.key]} size={16} className={active ? "" : "text-secondary"} />
                  {t.time.slots[slot.key]}
                  <span className={cn("text-label-sm font-medium", active ? "text-surface/70" : "text-on-surface-variant")}>
                    {t.time.range(slot.from, slot.to)}
                  </span>
                </>
              )}
              {isCurrent && (
                <span className="absolute -top-1 -right-1 flex size-2.5" title={t.time.now}>
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-primary" />
                </span>
              )}
            </button>
          );
        })}
        {timeSlot === "now" && currentSlot === null && (
          <span className="shrink-0 text-label-sm font-semibold text-on-surface-variant">{t.time.offHours}</span>
        )}
      </div>

      {/* Category ribbon: scrollbar hidden, so mouse users drag it or use the wheel (useDragScroll) */}
      <div ref={ribbonRef} className="scrollbar-none cursor-grab -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-2">
        {content.categories.map((c) => {
          const active = category === c.key;
          const { icon, color } = categoryIcons[c.key];
          return (
            <button
              key={c.key}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(c.key)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-label-md font-semibold shadow-sm transition-all",
                active ? "bg-on-surface text-surface" : "bg-surface-container-lowest text-on-surface hover:bg-surface-container",
              )}
            >
              <HugeiconsIcon icon={icon} size={16} className={active ? "" : color} />
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-1 sm:gap-2">
          {spot && (
            <button
              type="button"
              onClick={() => {
                setSpot(null);
                clearSpotParam();
              }}
              aria-label={t.feed.clearSpot}
              className={cn(pill, "bg-primary-fixed text-on-primary-fixed hover:bg-primary-fixed")}
            >
              {t.feed.spotFilter(spot)}
              <HugeiconsIcon icon={Cancel01Icon} size={14} />
            </button>
          )}
          <span className={cn(pill, "hover:bg-surface-container")}>
            <HugeiconsIcon icon={Navigation03Icon} size={16} className="text-primary" /> {t.header.location.areas[location]}
          </span>
          <button type="button" onClick={nextDistance} className={cn(pill, "text-on-surface-variant")} title={t.feed.maxDistance}>
            <HugeiconsIcon icon={FilterHorizontalIcon} size={16} className="text-outline" />
            {t.feed.max} <strong className="font-semibold text-on-surface">{maxDistance.toFixed(1)} {t.common.km}</strong>
          </button>
          <button
            type="button"
            aria-pressed={minRating}
            onClick={() => setMinRating((v) => !v)}
            className={cn(pill, minRating ? "bg-primary-fixed text-on-primary-fixed hover:bg-primary-fixed" : "text-on-surface")}
          >
            <HugeiconsIcon icon={StarIcon} size={16} fill="currentColor" className="text-star" /> {t.feed.rating}
          </button>
          <div className="inline-flex rounded-lg bg-surface-container p-0.5" role="group" aria-label={t.feed.priceLevel}>
            {([1, 2, 3, 4] as PriceLevel[]).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={price === p}
                onClick={() => setPrice((cur) => (cur === p ? null : p))}
                className={cn(
                  "rounded px-2.5 py-1 text-label-sm font-bold transition-colors",
                  price === p ? "bg-surface-container-lowest text-on-surface shadow-xs" : "text-on-surface-variant hover:text-on-surface",
                )}
              >
                {"$".repeat(p)}
              </button>
            ))}
          </div>
        </div>
        <label className="ml-auto flex items-center gap-2">
          <span className="hidden text-label-sm font-bold tracking-wider text-outline uppercase sm:inline-block">{t.feed.sortBy}</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="cursor-pointer rounded-lg bg-surface-container py-1.5 pr-8 pl-3 text-label-md font-semibold text-on-surface transition-colors hover:bg-surface-container-high focus:outline-none"
          >
            {(Object.keys(sorters) as SortKey[]).map((k) => (
              <option key={k} value={k}>{t.feed.sort[k]}</option>
            ))}
          </select>
        </label>
      </div>
      </>
      )}

      {feed.isError && !feed.isFetching && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-xl bg-destructive/10 p-3 text-body-sm font-semibold text-destructive">
          {t.feed.loadFailed}
          <button type="button" onClick={() => void feed.refetch()} className="rounded-lg bg-surface-container-lowest px-3 py-1.5 text-label-md text-on-surface">
            {t.feed.retry}
          </button>
        </div>
      )}

      {/* Cards (dimmed while a new filter combination loads over the previous results) */}
      {shown.length > 0 ? (
        <motion.div layout className={cn("grid gap-4 transition-opacity md:grid-cols-2", feed.isPlaceholderData && "opacity-60")}>
          <AnimatePresence mode="popLayout">
            {shown.map((r, i) => (
              // Scroll-in reveal from card.tsx; z-index lifts the selected card above the overlay while it flies.
              // The flown card stays (invisible) over the quick view, so it must not catch the
              // wheel/clicks meant for the panel underneath: pointer-events off while selected.
              <motion.div
                key={r.slug}
                layout
                className="relative"
                style={{ zIndex: selected?.slug === r.slug ? 200 : "auto", pointerEvents: selected?.slug === r.slug ? "none" : undefined }}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.5, delay: (i % 2) * 0.1 }}
              >
                <ReviewCard
                  review={r}
                  isSelected={selected?.slug === r.slug}
                  onSelect={() => setSelected({ slug: r.slug })}
                  onSelectComments={() => setSelected({ slug: r.slug, openComments: true })}
                  targetRef={panelRef}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : settled && !feed.isError ? (
        <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest p-10 text-center">
          <p className="mb-1 font-heading text-headline-sm text-on-surface">{t.feed.emptyTitle}</p>
          <p className="mb-4 text-body-sm text-on-surface-variant">{t.feed.emptyText}</p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setMinRating(false);
              setPrice(null);
              setMaxDistance(DEFAULT_DISTANCE);
              setSpot(null);
              clearSpotParam();
              setTimeSlot("all");
              useTasteStore.getState().setQuery("");
              useTasteStore.getState().setLocation("all");
            }}
            className="rounded-lg bg-on-surface px-4 py-2 text-title-md font-semibold text-surface"
          >
            {t.feed.reset}
          </button>
        </div>
      ) : null}

      {/* Infinite scroll: skeletons while the next page loads, sentinel triggers it */}
      {loading && (
        <div className="grid gap-4 md:grid-cols-2" aria-hidden>
          {[0, 1].map((k) => (
            <div key={k} className="animate-pulse overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm">
              <div className="aspect-4/3 bg-surface-container" />
              <div className="space-y-2 p-4">
                <div className="h-3 w-1/3 rounded bg-surface-container" />
                <div className="h-5 w-2/3 rounded bg-surface-container-high" />
                <div className="h-3 w-full rounded bg-surface-container" />
                <div className="h-3 w-5/6 rounded bg-surface-container" />
              </div>
            </div>
          ))}
        </div>
      )}
      {hasMore && autoLoad && <div ref={sentinelRef} aria-hidden className="h-px" />}
      {hasMore && !autoLoad && !isFetchingNextPage && (
        <button
          type="button"
          onClick={() => void fetchNextPage()}
          className="mx-auto rounded-lg bg-on-surface px-5 py-2.5 text-title-md font-semibold text-surface transition-colors hover:bg-on-surface/90"
        >
          {t.feed.loadMore(total - shown.length)}
        </button>
      )}
      <span className="sr-only" aria-live="polite">{loading ? t.feed.loadingMore : ""}</span>
      {!hasMore && shown.length > 6 && (
        <p className="text-center text-body-sm text-on-surface-variant">{t.feed.end}</p>
      )}

      <p className="text-center text-label-sm font-bold text-outline">
        {t.feed.count(shown.length, total, spot ?? t.header.location.areas[location])}
      </p>

      <AnimatePresence>
        {selected && selectedReview && (
          <QuickView
            key={selected.slug}
            review={selectedReview}
            initialOpenComments={selected.openComments}
            panelRef={panelRef}
            onClose={closeQuickView}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Clock01Icon,
  Coffee01Icon,
  Location01Icon,
  Moon02Icon,
  Sun03Icon,
  SunriseIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { MEAL_SLOTS, type MealSlot, type Spot } from "@/app/interface/Review";
import MapEmbed from "@/app/components/maps/Map";
import ReviewForm from "./review/ReviewForm";
import { useI18n } from "@/app/i18n/client";
import { useTasteStore } from "@/app/store/useTasteStore";
import { postReview } from "@/app/actions/interactions";
import { useQueryClient } from "@tanstack/react-query";

const input =
  "h-10 w-full rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 text-body-md focus:border-primary focus:outline-none";

const ALL_SLOTS: MealSlot[] = MEAL_SLOTS.map((s) => s.key);

const slotIcons: Record<MealSlot, IconSvgElement> = {
  morning: SunriseIcon,
  noon: Sun03Icon,
  afternoon: Coffee01Icon,
  evening: Moon02Icon,
};

function parseHourToken(hourStr: string, minStr?: string, ampm?: string): number {
  let h = Number(hourStr);
  const m = minStr ? Number(minStr) : 0;
  if (ampm) {
    const lower = ampm.toLowerCase();
    if (lower === "pm" && h < 12) h += 12;
    if (lower === "am" && h === 12) h = 0;
  }
  return h + m / 60;
}

/** Derives matching meal slots from a spot's opening hours or existing reviews at that spot. */
function inferSpotSlots(spot: Spot | undefined, spotReviewSlots: MealSlot[][]): MealSlot[] {
  const ranges: [number, number][] = [];
  const re = /(\d{1,2})(?::(\d{2}))?\s*(AM|PM|am|pm)?\s*[-–—]\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM|am|pm)?/g;
  for (const line of spot?.hours ?? []) {
    for (const m of line.matchAll(re)) {
      const start = parseHourToken(m[1], m[2], m[3]);
      const end = parseHourToken(m[4], m[5], m[6]);
      if (Number.isNaN(start) || Number.isNaN(end)) continue;
      if (end > start) ranges.push([start, end]);
      else ranges.push([start, 24], [0, end]);
    }
  }
  if (ranges.length) {
    const bounds: { key: MealSlot; from: number; to: number }[] = [
      { key: "morning", from: 6, to: 10 },
      { key: "noon", from: 10, to: 15 },
      { key: "afternoon", from: 15, to: 19 },
      { key: "evening", from: 19, to: 23 },
    ];
    const match = (minOverlap: number) =>
      bounds
        .filter(({ from, to }) => ranges.some(([s, e]) => Math.min(e, to) - Math.max(s, from) >= minOverlap))
        .map((b) => b.key);
    const strong = match(1.5);
    const fromHours = strong.length ? strong : match(0.25);
    if (fromHours.length) return fromHours;
  }
  const union = new Set<MealSlot>();
  for (const list of spotReviewSlots) for (const s of list) union.add(s);
  if (union.size > 0) return ALL_SLOTS.filter((s) => union.has(s));
  return ALL_SLOTS;
}

/** The map searches once typing pauses, not on every keystroke (each search reloads the iframe). */
function useSettled(value: string, delayMs = 600) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value.trim()), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return settled;
}

// "Post a Bite": saves the review through the API, then opens its page.
// Beside the form (below it on narrow screens), a map follows the spot being typed.
export default function PostBite() {
  const { t, href, content } = useI18n();
  const router = useRouter();
  const queryClient = useQueryClient();
  // "Review a dish here" on a spot page links to /reviews/new?spot=<slug>
  const preset = content.getSpot(useSearchParams().get("spot") ?? undefined);
  const [spot, setSpot] = useState(preset?.name ?? "");
  // Suggestions: spots someone reviewed or an admin checked. A typed name matching one links the review to it;
  // any other name creates a new (unverified) spot on the API side.
  const suggestions = content.spots.filter((s) => s.reviewCount > 0 || s.verified);
  const picked = suggestions.find((s) => s.name.toLowerCase() === spot.trim().toLowerCase());
  const pickedSpotSlots = picked
    ? inferSpotSlots(picked, content.spotReviews(picked.slug).map((r) => r.slots))
    : null;
  // `customSlots` is null while following the picked spot automatically; set once the user clicks a slot chip.
  const [customSlots, setCustomSlots] = useState<MealSlot[] | null>(null);
  const slots = customSlots ?? pickedSpotSlots ?? ALL_SLOTS;
  const allSelected = slots.length === ALL_SLOTS.length;
  const location = useTasteStore((s) => s.location);
  const mapRegion = picked
    ? t.header.location.areas[picked.area]
    : location !== "all"
      ? t.header.location.areas[location]
      : t.common.city;
  const mapSpot = useSettled(picked?.address || spot);

  const toggleSlot = (key: MealSlot) => {
    const next = slots.includes(key) ? slots.filter((s) => s !== key) : [...slots, key];
    // Keep at least one slot selected so the dish is always discoverable in time filters
    if (next.length > 0) setCustomSlots(ALL_SLOTS.filter((s) => next.includes(s)));
  };

  return (
    <div className="@container">
      <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)]">
        <ReviewForm
          title={t.form.postTitle}
          extraFields={
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-label-md font-semibold text-on-surface">
                    {t.form.dish}
                  </span>
                  <input
                    name="dish"
                    required
                    maxLength={255}
                    placeholder={t.form.dishPlaceholder}
                    className={input}
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-label-md font-semibold text-on-surface">
                    {t.form.spot}
                  </span>
                  <input
                    name="spot"
                    required
                    maxLength={255}
                    list="spot-suggestions"
                    autoComplete="off"
                    value={spot}
                    onChange={(e) => {
                      setSpot(e.target.value);
                      // Switching spots resets slots so the new spot's serving hours take effect automatically
                      setCustomSlots(null);
                    }}
                    placeholder={t.form.spotPlaceholder}
                    className={input}
                  />
                  <datalist id="spot-suggestions">
                    {suggestions.map((s) => (
                      <option key={s.slug} value={s.name}>
                        {s.address}
                      </option>
                    ))}
                  </datalist>
                  <input type="hidden" name="spotSlug" value={picked?.slug ?? ""} />
                  <span className="mt-1 block text-label-sm text-on-surface-variant">{t.form.spotHint}</span>
                </label>
              </div>

              {/* Meal time slots: auto-matched to the picked spot's hours and freely adjustable */}
              <div className="rounded-xl bg-surface-container-low p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-label-md font-semibold text-on-surface">
                    <HugeiconsIcon icon={Clock01Icon} size={16} className="text-primary" />
                    {t.form.slots}
                  </span>
                  <button
                    type="button"
                    aria-pressed={allSelected}
                    onClick={() => setCustomSlots(ALL_SLOTS)}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-label-sm font-semibold transition-colors",
                      allSelected
                        ? "bg-on-surface text-surface"
                        : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface",
                    )}
                  >
                    {t.time.all}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2" role="group" aria-label={t.form.slots}>
                  {MEAL_SLOTS.map((slot) => {
                    const active = slots.includes(slot.key);
                    return (
                      <button
                        key={slot.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleSlot(slot.key)}
                        className={cn(
                          "flex items-center gap-1.5 rounded-lg border px-3 py-2 text-label-md font-semibold transition-colors",
                          active
                            ? "border-primary bg-primary text-on-primary shadow-xs"
                            : "border-outline-variant/60 bg-surface-container-lowest text-on-surface hover:bg-surface-container",
                        )}
                      >
                        <HugeiconsIcon icon={slotIcons[slot.key]} size={16} className={active ? "" : "text-secondary"} />
                        <span>{t.time.slots[slot.key]}</span>
                        <span className={cn("text-label-sm font-medium", active ? "text-on-primary/80" : "text-on-surface-variant")}>
                          {t.time.range(slot.from, slot.to)}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {slots.map((s) => (
                  <input key={s} type="hidden" name="slots" value={s} />
                ))}
                <p className="mt-2 text-label-sm text-on-surface-variant">
                  {picked?.hours?.length ? t.form.spotHoursHint(picked.hours.join(" · ")) : t.form.slotsHint}
                </p>
              </div>
            </div>
          }
          onPublish={async (draft, form) => {
            if (slots.length === 0) return t.form.errSlots;
            const data = new FormData(form); // dish + spot + spotSlug + slots
            data.set("rating", String(draft.rating));
            data.set("notes", draft.notes);
            draft.tags.forEach((tag) => data.append("tags", tag));
            if (draft.photo) data.set("photo", draft.photo);
            draft.gallery?.forEach((file) => data.append("gallery", file));
            const res = await postReview(data);
            if (!res.ok) {
              if (res.error === "auth") useTasteStore.setState({ user: null });
              if (res.error === "rate") return t.discussion.tooMany;
              if (res.error === "invalid" && res.message) return res.message;
              return res.error === "auth"
                ? t.discussion.sessionExpired
                : t.discussion.postFailed;
            }
            // The new review goes to the top of the feeds: drop the cached pages
            void queryClient.invalidateQueries({ queryKey: ["feed"] });
            router.push(href(`/reviews/${res.slug}`));
          }}
        />
        <aside className="self-start rounded-2xl bg-surface-container-lowest p-4 shadow-sm @4xl:sticky @4xl:top-24">
          <div className="mb-3 flex items-start gap-2">
            <HugeiconsIcon
              icon={Location01Icon}
              size={20}
              className="mt-0.5 shrink-0 text-primary"
            />
            <div className="min-w-0">
              <p className="font-heading text-headline-sm text-on-surface">
                {t.form.mapTitle}
              </p>
              <p className="truncate text-label-sm font-bold text-outline">
                {mapSpot || t.form.mapEmpty}
              </p>
            </div>
          </div>
          <div className="h-80 @4xl:h-[460px]">
            {/* key: a new search loads a fresh iframe instead of keeping the old one's history */}
            <MapEmbed
              key={`${mapSpot}-${mapRegion}`}
              query={mapSpot ? `${mapSpot}, ${mapRegion}` : mapRegion}
              title={t.form.mapTitle}
            />
          </div>
          <p className="mt-2 text-label-sm text-on-surface-variant">
            {t.form.mapHint}
          </p>
        </aside>
      </div>
    </div>
  );
}

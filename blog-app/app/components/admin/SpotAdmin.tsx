"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useState, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Delete02Icon, PencilEdit02Icon, Search01Icon, StarIcon, ViewIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import type { Spot } from "@/app/interface/Review";
import { priceLabel } from "@/app/lib/content";
import { useI18n } from "@/app/i18n/client";
import { deleteSpot, saveSpot, type SpotActionResult } from "@/app/actions/spots";
import SpotForm from "./spot/SpotForm";
import DeleteForm from "./spot/DeleteForm";
import { ADMIN_BUTTON_CLASS, ADMIN_INPUT_CLASS } from "./spot/styles";

type Mode = { kind: "none" } | { kind: "new" } | { kind: "edit"; slug: string } | { kind: "delete"; slug: string };

const fold = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

// Admin list + editor for spots. The list comes from the server page; after each write the page is
// refreshed (router.refresh) so counts, slugs and ratings are always the API's.
export default function SpotAdmin({ initialSpots: spots }: { initialSpots: Spot[] }) {
  const { t, href } = useI18n();
  const a = t.pages.adminSpots;
  const router = useRouter();
  const [mode, setMode] = useState<Mode>({ kind: "none" });
  const [text, setText] = useState("");
  const [onlyUnverified, setOnlyUnverified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const query = fold(useDeferredValue(text).trim());

  const unverifiedCount = spots.filter((s) => !s.verified).length;
  const shown = spots
    .filter((s) => !onlyUnverified || !s.verified)
    .filter((s) => !query || fold(`${s.name} ${s.address}`).includes(query));
  const current = mode.kind === "edit" || mode.kind === "delete" ? spots.find((s) => s.slug === mode.slug) : undefined;

  const open = (next: Mode) => {
    setError(null);
    setMode(next);
  };

  /** Runs a write; on success closes the editor and reloads the list from the API. */
  const run = (action: () => Promise<SpotActionResult>) =>
    startTransition(async () => {
      setError(null);
      const res = await action();
      if (!res.ok) {
        setError(a.errors[res.error]);
        return;
      }
      setMode({ kind: "none" });
      router.refresh();
    });

  const chip = (active: boolean) =>
    cn(
      "shrink-0 rounded-lg px-3 py-1.5 text-label-md font-semibold transition-colors",
      active ? "bg-on-surface text-surface" : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high",
    );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <div className={cn("flex min-w-0 flex-col gap-3", mode.kind === "none" ? "lg:col-span-12" : "lg:col-span-7")}>
        <div className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
          <label className="relative">
            <HugeiconsIcon icon={Search01Icon} size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-outline" />
            <input
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={a.search}
              aria-label={a.search}
              className={cn(ADMIN_INPUT_CLASS, "pl-10")}
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setOnlyUnverified(false)} className={chip(!onlyUnverified)}>
              {a.filterAll} ({spots.length})
            </button>
            <button type="button" onClick={() => setOnlyUnverified(true)} className={chip(onlyUnverified)}>
              {a.filterUnverified} ({unverifiedCount})
            </button>
            <button
              type="button"
              onClick={() => open({ kind: "new" })}
              className={cn(ADMIN_BUTTON_CLASS, "ml-auto whitespace-nowrap bg-primary text-on-primary hover:bg-primary-container")}
            >
              <HugeiconsIcon icon={Add01Icon} size={18} /> {a.add}
            </button>
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="rounded-xl bg-surface-container-lowest p-8 text-center text-on-surface-variant">{a.empty}</p>
        ) : (
          <ul className="divide-y divide-outline-variant/30 overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm">
            {shown.map((s) => {
              const selected = (mode.kind === "edit" || mode.kind === "delete") && mode.slug === s.slug;
              return (
                <li key={s.slug} className={cn("flex items-center gap-3 p-3", selected && "bg-primary-fixed/40")}>
                  <Image src={s.image} alt="" width={48} height={48} className="size-12 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 text-title-md font-semibold text-on-surface">
                      <span className="truncate">{s.name}</span>
                      {!s.verified && (
                        <span className="rounded-md bg-secondary-fixed px-1.5 py-0.5 text-label-sm font-bold text-on-secondary-fixed">
                          {a.unverified}
                        </span>
                      )}
                    </p>
                    <p className="truncate text-label-sm text-on-surface-variant">
                      {[t.header.location.areas[s.area], s.cuisine, s.price && priceLabel(s.price)].filter(Boolean).join(" · ")}
                    </p>
                    <p className="flex items-center gap-1 text-label-sm font-semibold text-outline">
                      {a.reviews(s.reviewCount)}
                      {s.reviewCount > 0 && (
                        <>
                          · <HugeiconsIcon icon={StarIcon} size={12} fill="currentColor" className="text-star" /> {s.rating.toFixed(1)}
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Link href={href(`/spots/${s.slug}`)} title={a.view} aria-label={a.view} className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container">
                      <HugeiconsIcon icon={ViewIcon} size={18} />
                    </Link>
                    <button type="button" onClick={() => open({ kind: "edit", slug: s.slug })} title={a.edit} aria-label={a.edit} className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container">
                      <HugeiconsIcon icon={PencilEdit02Icon} size={18} />
                    </button>
                    <button type="button" onClick={() => open({ kind: "delete", slug: s.slug })} title={a.delete} aria-label={a.delete} className="rounded-lg p-2 text-destructive hover:bg-destructive/10">
                      <HugeiconsIcon icon={Delete02Icon} size={18} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {mode.kind !== "none" && (
        <aside className="min-w-0 rounded-2xl bg-surface-container-lowest p-5 shadow-sm lg:sticky lg:top-24 lg:col-span-5 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
          {mode.kind === "delete" && current ? (
            <DeleteForm
              key={current.slug}
              spot={current}
              others={spots.filter((s) => s.slug !== current.slug)}
              pending={pending}
              error={error}
              onCancel={() => open({ kind: "none" })}
              onDelete={(moveTo) => run(() => deleteSpot(current.slug, moveTo))}
            />
          ) : (
            <SpotForm
              key={current?.slug ?? "new"}
              spot={mode.kind === "edit" ? current : undefined}
              pending={pending}
              error={error}
              onCancel={() => open({ kind: "none" })}
              onSubmit={(form) => run(() => saveSpot(mode.kind === "edit" ? mode.slug : null, form))}
            />
          )}
        </aside>
      )}
    </div>
  );
}

"use client";
import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location01Icon, Search01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { AREAS, type Area } from "@/app/interface/Review";
import { priceLabel } from "@/app/lib/content";
import { useI18n } from "@/app/i18n/client";

/** Same accent-insensitive match the API uses for names: "pho" finds "Phở". */
const fold = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

// Directory of spots on /spots: area chips + a name / address filter, all client-side
// (the spots come with the content bundle). A spot nobody has reviewed and no admin has checked yet is left out.
export default function SpotList() {
  const { t, href, content } = useI18n();
  const [area, setArea] = useState<Area | "all">("all");
  const [text, setText] = useState("");
  const query = fold(useDeferredValue(text).trim());

  const visible = content.spots.filter((s) => s.reviewCount > 0 || s.verified);
  const shown = visible
    .filter((s) => area === "all" || s.area === area)
    .filter((s) => !query || fold(`${s.name} ${s.address} ${s.cuisine ?? ""}`).includes(query));

  const activeAreas = AREAS.filter((a) => visible.some((s) => s.area === a));

  const chip = (active: boolean) =>
    cn(
      "shrink-0 rounded-lg px-3 py-1.5 text-label-md font-semibold transition-colors",
      active ? "bg-on-surface text-surface" : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high",
    );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm md:flex-row md:items-center">
        <div className="flex flex-1 items-center gap-2 overflow-x-auto">
          <button type="button" onClick={() => setArea("all")} className={chip(area === "all")}>
            {t.pages.spots.allAreas}
          </button>
          {activeAreas.map((a) => (
            <button key={a} type="button" onClick={() => setArea(a)} className={chip(area === a)}>
              {t.header.location.areas[a]}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center md:ml-auto">
          <select
            value={area}
            onChange={(e) => setArea(e.target.value as Area | "all")}
            aria-label={t.header.location.label}
            className="h-10 rounded-lg border border-outline-variant/50 bg-surface px-3 text-label-md font-semibold text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="all">{t.pages.spots.allAreas}</option>
            {AREAS.map((a) => (
              <option key={a} value={a}>
                {t.header.location.areas[a]}
              </option>
            ))}
          </select>
          <label className="relative sm:w-64">
            <HugeiconsIcon icon={Search01Icon} size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-outline" />
            <input
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.pages.adminSpots.search}
              aria-label={t.pages.adminSpots.search}
              className="h-10 w-full rounded-lg border border-outline-variant/50 bg-surface pr-3 pl-10 text-body-md focus:border-primary focus:outline-none"
            />
          </label>
        </div>
      </div>

      <p className="text-label-md font-semibold text-on-surface-variant">{t.pages.spots.count(shown.length)}</p>

      {shown.length === 0 ? (
        <p className="rounded-xl bg-surface-container-lowest p-8 text-center text-on-surface-variant">{t.pages.spots.empty}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((s) => (
            <li key={s.slug}>
              <Link
                href={href(`/spots/${s.slug}`)}
                className="group flex h-full gap-3 rounded-2xl bg-surface-container-lowest p-3 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative size-24 shrink-0 overflow-hidden rounded-xl">
                  <Image src={s.image} alt="" fill sizes="96px" className="object-cover transition-transform group-hover:scale-105" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <h2 className="truncate text-title-md font-semibold text-on-surface group-hover:text-primary">{s.name}</h2>
                  <p className="truncate text-label-sm text-on-surface-variant">
                    {[s.cuisine, s.price && priceLabel(s.price)].filter(Boolean).join(" · ")}
                  </p>
                  <p className="mt-1 flex items-center gap-1 truncate text-label-sm text-on-surface-variant">
                    <HugeiconsIcon icon={Location01Icon} size={14} className="shrink-0 text-primary" />
                    <span className="truncate">{s.address || t.header.location.areas[s.area]}</span>
                  </p>
                  <p className="mt-auto flex items-center gap-1 pt-1 text-label-sm font-bold text-on-surface">
                    {s.reviewCount > 0 ? (
                      <>
                        <HugeiconsIcon icon={StarIcon} size={14} fill="currentColor" className="text-star" />
                        {s.rating.toFixed(1)}
                        <span className="font-semibold text-outline">· {t.pages.spots.reviews(s.reviewCount)}</span>
                      </>
                    ) : (
                      <span className="font-semibold text-outline">{t.pages.spots.noReviewsYet}</span>
                    )}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

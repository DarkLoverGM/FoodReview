"use client";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Location01Icon, Navigation03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { AREAS } from "@/app/interface/Review";
import { useTasteStore } from "@/app/store/useTasteStore";
import { useI18n } from "@/app/i18n/client";
import { detectLocationByGps } from "@/app/lib/useAutoLocation";
import { useDismiss } from "../useDismiss";
import { DropBlock, DropItem, DropPanel, bubbleHover } from "../Dropdown";

const LOCATIONS = ["all", ...AREAS] as const;

/** Location dropdown: auto-detects region via GPS/agent or lets the user pick any of Vietnam's 34 provinces/cities. */
export default function LocationPicker({ className }: { className?: string }) {
  const { t } = useI18n();
  const location = useTasteStore((s) => s.location);
  const locationMode = useTasteStore((s) => s.locationMode);
  const setLocation = useTasteStore((s) => s.setLocation);
  const { open, setOpen, ref } = useDismiss();
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const detectCurrentLocation = async () => {
    if (locating) return;
    setNotice(null);
    setLocating(true);
    const res = await detectLocationByGps();
    setLocating(false);
    if (res.ok) {
      setLocation(res.area, "auto");
      setOpen(false);
      return;
    }
    if (res.reason === "denied") setNotice(t.header.location.denied);
    else if (res.reason === "outside") {
      setLocation("all", "manual");
      setNotice(t.header.location.outsideVn);
    } else setNotice(t.header.location.unavailable);
  };

  return (
    <div ref={ref} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.header.location.label}
        onClick={() => {
          setNotice(null);
          setOpen((o) => !o);
        }}
        className="flex h-11 items-center gap-1.5 rounded-lg border border-outline-variant/50 bg-surface px-3.5 text-title-md font-semibold text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
      >
        <HugeiconsIcon
          icon={locationMode === "auto" && location !== "all" ? Navigation03Icon : Location01Icon}
          size={18}
          className="text-primary"
        />
        <span>{t.header.location.areas[location]}</span>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={16}
          className={cn("transition-transform", open && "rotate-180")}
        />
      </button>

      <DropPanel
        open={open}
        role="dialog"
        aria-label={t.header.location.label}
        className="absolute top-full left-0 z-50 mt-2 w-60 overflow-hidden rounded-lg border border-outline-variant/40 bg-surface-container-lowest shadow-lg"
      >
        <DropBlock className="border-b border-outline-variant/30 p-1.5">
          <button
            type="button"
            disabled={locating}
            onClick={() => void detectCurrentLocation()}
            className="flex w-full items-center justify-between gap-2 rounded-md bg-primary-fixed/60 px-3 py-2 text-left text-label-md font-semibold text-on-primary-fixed transition-colors hover:bg-primary-fixed disabled:opacity-60"
          >
            <span className="flex items-center gap-2">
              <HugeiconsIcon
                icon={Navigation03Icon}
                size={16}
                className={cn("text-primary", locating && "animate-pulse")}
              />
              {locating ? t.header.location.locating : t.header.location.useMyLocation}
            </span>
            {locationMode === "auto" && !locating && (
              <span className="rounded bg-primary px-1.5 py-0.5 text-[10px] font-bold text-on-primary uppercase">
                {t.header.location.autoBadge}
              </span>
            )}
          </button>
          {notice && (
            <p role="status" className="mt-1.5 px-2 text-label-sm font-medium text-destructive">
              {notice}
            </p>
          )}
        </DropBlock>

        <ul role="listbox" aria-label={t.header.location.label} className="max-h-64 overflow-y-auto py-1">
          {LOCATIONS.map((loc) => {
            const selected = loc === location;
            return (
              <DropItem key={loc} role="option" aria-selected={selected}>
                <button
                  type="button"
                  {...bubbleHover}
                  onClick={() => {
                    setNotice(null);
                    setLocation(loc, "manual");
                    setOpen(false);
                  }}
                  className={cn(
                    "bubble flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-label-md font-semibold whitespace-nowrap transition-colors",
                    selected
                      ? "text-primary"
                      : "text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  {t.header.location.areas[loc]}
                  {selected && <HugeiconsIcon icon={Tick02Icon} size={16} />}
                </button>
              </DropItem>
            );
          })}
        </ul>
      </DropPanel>
    </div>
  );
}

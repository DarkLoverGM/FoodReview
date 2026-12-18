import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Coffee01Icon, DrinkIcon, Restaurant01Icon } from "@hugeicons/core-free-icons";
import type { Dictionary } from "@/app/i18n/dictionaries";
import Panel from "../ui/Panel";

export default function TastingDensity({
  t,
  href,
}: {
  t: Dictionary;
  href: (p: string) => string;
}) {
  // Sticks while the (much longer) feed keeps scrolling, so the column is never empty below it.
  return (
    <Panel className="lg:sticky lg:top-24">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-title-lg font-semibold text-on-surface">{t.sidebar.density}</h3>
        <span className="flex items-center gap-1.5 text-label-sm font-bold text-primary">
          <span className="size-2 animate-pulse rounded-full bg-primary" /> {t.sidebar.liveMap}
        </span>
      </div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
        <Image src="/img/map-density.png" alt={t.sidebar.mapAlt} fill sizes="400px" className="object-cover" />
        <div className="absolute inset-0 bg-primary/5" />
        <span className="absolute top-[42%] left-[38%] flex size-8 items-center justify-center rounded-full bg-primary text-on-primary shadow-lg ring-4 ring-primary/20">
          <HugeiconsIcon icon={Restaurant01Icon} size={16} />
        </span>
        <span className="absolute top-[55%] left-[62%] flex size-7 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container shadow-lg">
          <HugeiconsIcon icon={Coffee01Icon} size={14} />
        </span>
        <span className="absolute top-[52%] left-[72%] flex size-7 items-center justify-center rounded-full bg-tertiary text-on-primary shadow-lg">
          <HugeiconsIcon icon={DrinkIcon} size={14} />
        </span>
        <div className="absolute inset-x-2 bottom-2 flex items-center justify-between rounded-lg bg-surface-container-lowest/90 px-3 py-1.5 text-label-sm font-bold backdrop-blur-md">
          <span className="text-on-surface">{t.sidebar.activeTonight(48)}</span>
          <Link href={`${href("/")}#top-rated`} className="text-primary">
            {t.sidebar.openRadar}
          </Link>
        </div>
      </div>
      <div className="mt-3 flex justify-between text-label-sm text-on-surface-variant">
        <span>
          {t.sidebar.highActivity} <strong className="text-on-surface">Little Tokyo</strong>
        </span>
        <span>
          {t.sidebar.avgWait} <strong className="text-on-surface">~18m</strong>
        </span>
      </div>
    </Panel>
  );
}

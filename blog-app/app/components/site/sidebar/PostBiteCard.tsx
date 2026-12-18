import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { CameraAdd01Icon, Restaurant01Icon } from "@hugeicons/core-free-icons";
import type { Dictionary } from "@/app/i18n/dictionaries";

export default function PostBiteCard({
  t,
  href,
}: {
  t: Dictionary;
  href: (p: string) => string;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-fixed to-secondary-fixed/60 p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-on-primary shadow-sm">
          <HugeiconsIcon icon={Restaurant01Icon} size={20} />
        </span>
        <span className="rounded-full bg-surface-container-lowest/80 px-2.5 py-1 text-label-sm font-bold tracking-wider text-on-surface uppercase">
          {t.sidebar.earnBadges}
        </span>
      </div>
      <h3 className="mb-1 font-heading text-headline-sm font-semibold text-on-surface">{t.sidebar.hadBite}</h3>
      <p className="mb-4 text-body-sm text-on-surface-variant">
        {t.sidebar.hadBiteText}
      </p>
      <Link
        href={href("/reviews/new")}
        className="flex h-11 items-center justify-center gap-2 rounded-xl bg-primary text-title-md font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container"
      >
        <HugeiconsIcon icon={CameraAdd01Icon} size={20} />
        {t.sidebar.writeDispatch}
      </Link>
    </div>
  );
}

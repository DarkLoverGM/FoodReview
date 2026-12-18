import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { FavouriteIcon, Message01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import type { Dictionary } from "@/app/i18n/dictionaries";
import type { Debate } from "@/app/interface/Review";
import TimeAgo from "../TimeAgo";
import Panel from "../ui/Panel";

export default function TastingDebates({
  t,
  href,
  debates,
}: {
  t: Dictionary;
  href: (p: string) => string;
  debates: Debate[];
}) {
  return (
    <Panel>
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="text-title-lg font-semibold text-on-surface">{t.sidebar.debates}</h3>
          <p className="text-label-sm font-bold text-outline">{t.sidebar.debatesText}</p>
        </div>
        <HugeiconsIcon icon={Message01Icon} size={22} className="text-primary" />
      </div>
      {debates.length === 0 ? (
        <p className="rounded-xl bg-surface-container-low p-4 text-center text-body-sm text-on-surface-variant">
          {t.discussion.noReviews}
        </p>
      ) : (
        <div className="space-y-3">
          {debates.map((d) => (
            <Link
              key={d.id}
              href={href(`/reviews/${d.slug}#comment-${d.id}`)}
              className="block rounded-xl bg-surface-container-low p-3 transition-colors hover:bg-surface-container"
            >
              <div className="mb-1 flex items-center gap-2">
                <span className="max-w-[65%] truncate rounded-md bg-primary-fixed px-2 py-0.5 text-label-sm font-bold text-on-primary-fixed">
                  {d.tag}
                </span>
                <span className="shrink-0 text-label-sm font-bold text-outline">
                  <TimeAgo iso={d.createdAt} />
                </span>
              </div>
              <p className="mb-2 line-clamp-3 text-body-sm font-medium text-on-surface">&ldquo;{d.question}&rdquo;</p>
              <div className="flex items-center gap-4 text-label-sm font-bold text-on-surface-variant">
                <span className="flex items-center gap-1">
                  <HugeiconsIcon icon={Message01Icon} size={14} /> {t.sidebar.answers(d.answers)}
                </span>
                <span className="flex items-center gap-1">
                  <HugeiconsIcon icon={d.stat.kind === "likes" ? FavouriteIcon : UserGroupIcon} size={14} />{" "}
                  {t.sidebar[d.stat.kind](d.stat.count)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Panel>
  );
}

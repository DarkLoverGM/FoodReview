"use client";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Money01Icon, NoodlesIcon, SoupIcon, Store01Icon } from "@hugeicons/core-free-icons";
import type { Review } from "@/app/interface/Review";
import { Kicker, Meter, Panel } from "../ui";
import { useI18n } from "@/app/i18n/client";

const metricIcons: IconSvgElement[] = [SoupIcon, NoodlesIcon, Money01Icon, Store01Icon];

export default function Scorecard({ review }: { review: Review }) {
  const { t } = useI18n();
  const d = review.detail!;
  return (
    <Panel id="review" className="scroll-mt-28">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <Kicker>{t.review.tastingMatrix}</Kicker>
          <h2 className="font-heading text-headline-sm font-semibold text-on-surface">{t.review.breakdown}</h2>
        </div>
        <div className="shrink-0 rounded-xl border border-primary/20 bg-primary-fixed/50 px-3 py-2 text-right">
          <span className="font-heading text-headline-md font-bold text-primary">{d.composite}</span>
          <span className="block text-label-sm font-bold text-on-surface-variant">{t.review.composite}</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {d.metrics.map((m, i) => (
          <div key={m.label}>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-label-md font-semibold text-on-surface">
                <HugeiconsIcon icon={metricIcons[i % metricIcons.length]} size={16} className="text-primary" />
                {m.label}
              </span>
              <span className="text-title-md font-semibold text-on-surface">
                {m.score.toFixed(1)} <span className="text-label-sm text-outline">/ 5.0</span>
              </span>
            </div>
            <Meter value={(m.score / 5) * 100} className={i % 2 ? "bg-secondary-container" : "bg-primary"} />
            {m.note && <p className="mt-1.5 text-label-sm text-on-surface-variant">{m.note}</p>}
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-t border-outline-variant/30 pt-4">
        {d.dietaryTags.map((tag, i) => (
          <span
            key={tag}
            className={
              i === d.dietaryTags.length - 1
                ? "rounded-full bg-primary-fixed px-2.5 py-1 text-label-sm font-bold text-on-primary-fixed"
                : "rounded-full bg-surface-container px-2.5 py-1 text-label-sm font-bold text-on-surface-variant"
            }
          >
            {tag}
          </span>
        ))}
      </div>
    </Panel>
  );
}

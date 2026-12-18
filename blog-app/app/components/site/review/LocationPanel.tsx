"use client";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { CallIcon, Clock01Icon, Location01Icon, Route01Icon, Train01Icon } from "@hugeicons/core-free-icons";
import MapEmbed from "@/app/components/maps/Map";
import type { Review } from "@/app/interface/Review";
import { Panel } from "../ui";
import { useI18n } from "@/app/i18n/client";

export default function LocationPanel({ review }: { review: Review }) {
  const { t, href, content } = useI18n();
  const d = review.detail;
  // The write-up's own details win; otherwise the spot's (managed by admins on /admin/spots)
  const spot = content.getSpot(review.spotSlug);
  const areaLabel = t.header.location.areas[spot?.area ?? review.area];
  const location = d?.address ?? (spot?.address ? spot.address : `${review.spot}, ${review.neighborhood}, ${areaLabel}`);
  const hours = d?.hours?.length ? d.hours : spot?.hours;
  const phone = d?.phone ?? spot?.phone;
  return (
    <Panel id="map-section" className="scroll-mt-28">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-title-lg font-semibold text-on-surface">{t.review.location}</h4>
      </div>
      {/* Reuses the existing Google Maps embed component */}
      <div className="mb-4 h-48">
        <MapEmbed query={location} title={t.quickView.mapOf(review.spot)} />
      </div>
      <div className="space-y-3 text-body-sm text-on-surface-variant">
        <div className="flex gap-2">
          <HugeiconsIcon icon={Location01Icon} size={18} className="shrink-0 text-primary" />
          <span>{location}</span>
        </div>
        {hours && hours.length > 0 && (
          <div className="flex gap-2">
            <HugeiconsIcon icon={Clock01Icon} size={18} className="shrink-0 text-primary" />
            <div>{hours.map((h) => <p key={h}>{h}</p>)}</div>
          </div>
        )}
        {d?.transit && (
          <div className="flex gap-2">
            <HugeiconsIcon icon={Train01Icon} size={18} className="shrink-0 text-primary" />
            <span>{d.transit}</span>
          </div>
        )}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(location)}`}
          target="_blank"
          rel="noreferrer"
          className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-on-surface text-label-md font-semibold text-surface"
        >
          <HugeiconsIcon icon={Route01Icon} size={16} /> {t.review.directions}
        </a>
        {phone ? (
          <a
            href={`tel:${phone.replace(/[^+\d]/g, "")}`}
            className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-outline-variant/60 text-label-md font-semibold text-on-surface"
          >
            <HugeiconsIcon icon={CallIcon} size={16} /> {t.review.call}
          </a>
        ) : (
          <span className="flex h-10 items-center justify-center rounded-lg border border-outline-variant/40 text-label-md text-outline">
            {t.review.noPhone}
          </span>
        )}
      </div>
      {review.spotSlug && (
        <Link
          href={href(`/spots/${review.spotSlug}`)}
          className="mt-3 block text-center text-label-md font-semibold text-primary hover:underline"
        >
          {t.review.exploreSpots}
        </Link>
      )}
    </Panel>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowRight01Icon,
  CallIcon,
  Clock01Icon,
  Location01Icon,
  Route01Icon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import MapEmbed from "@/app/components/maps/Map";
import ReviewCard from "@/app/components/site/ReviewCard";
import FreshOnNavigate from "@/app/components/site/FreshOnNavigate";
import { Chip, Container, Panel } from "@/app/components/site/ui";
import { fetchContent } from "@/app/lib/api";
import { priceLabel } from "@/app/lib/content";
import { getI18n } from "@/app/i18n/server";
import { defaultLocale } from "@/app/i18n/config";

// Cache Components requires at least one param; spots are the same in every locale.
export async function generateStaticParams() {
  const { spots } = await fetchContent(defaultLocale);
  return spots.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/spots/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { t, content } = await getI18n();
  const spot = content.getSpot(slug);
  if (!spot) return {};
  return { title: t.meta.spotTitle(spot.name), description: spot.description ?? spot.address };
}

/** One spot: its details (managed on /admin/spots), a map, and every dish reviewed there. */
export default async function SpotPage({ params }: PageProps<"/[lang]/spots/[slug]">) {
  const { slug } = await params;
  const { t, href, content } = await getI18n();
  const spot = content.getSpot(slug);
  if (!spot) notFound();

  const reviews = content.spotReviews(slug);
  const areaLabel = t.header.location.areas[spot.area];
  const location = spot.address ? spot.address : `${spot.name}, ${areaLabel}`;

  return (
    <FreshOnNavigate>
      <Container className="pt-6">
        <nav aria-label={t.review.breadcrumb} className="mb-4 flex flex-wrap items-center gap-1 text-label-md font-semibold text-on-surface-variant">
          <Link href={href("/spots")} className="hover:text-primary">{t.pages.spot.allSpots}</Link>
          <HugeiconsIcon icon={ArrowRight01Icon} size={14} className="text-outline" />
          <span aria-current="page" className="text-on-surface">{spot.name}</span>
        </nav>

        <div className="mb-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl md:size-24">
              <Image src={spot.image} alt="" fill sizes="96px" className="object-cover" priority />
            </div>
            <div className="min-w-0">
              <h1 className="font-heading text-[32px] leading-tight font-bold text-on-surface md:text-headline-lg">{spot.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Chip>{areaLabel}</Chip>
                {spot.cuisine && <Chip>{spot.cuisine}</Chip>}
                {spot.price && <Chip>{priceLabel(spot.price)}</Chip>}
                {spot.reviewCount > 0 && (
                  <span className="flex items-center gap-1 text-label-md font-bold text-on-surface">
                    <HugeiconsIcon icon={StarIcon} size={16} fill="currentColor" className="text-star" />
                    {spot.rating.toFixed(1)}
                    <span className="font-semibold text-outline">· {t.pages.spots.reviews(spot.reviewCount)}</span>
                  </span>
                )}
                {!spot.verified && (
                  <span className="rounded-md bg-secondary-fixed px-2 py-0.5 text-label-sm font-bold text-on-secondary-fixed">
                    {t.pages.spot.unverified}
                  </span>
                )}
              </div>
            </div>
          </div>
          <Link
            href={href(`/reviews/new?spot=${encodeURIComponent(spot.slug)}`)}
            className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-title-md font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container"
          >
            <HugeiconsIcon icon={Add01Icon} size={20} />
            {t.pages.spot.writeHere}
          </Link>
        </div>

        {/* Details first, full width: the site layout already has a sidebar on the right */}
        <Panel className="mb-6 grid gap-5 p-5 md:grid-cols-2">
          <div className="h-56 md:h-full md:min-h-56">
            <MapEmbed query={`${location}, ${areaLabel}`} title={t.quickView.mapOf(spot.name)} />
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            <h2 className="text-title-lg font-semibold text-on-surface">{t.pages.spot.info}</h2>
            <div className="flex gap-2 text-body-sm text-on-surface-variant">
              <HugeiconsIcon icon={Location01Icon} size={18} className="shrink-0 text-primary" />
              <span>{spot.address || t.pages.spot.noAddress}</span>
            </div>
            {spot.hours && spot.hours.length > 0 && (
              <div className="flex gap-2 text-body-sm text-on-surface-variant">
                <HugeiconsIcon icon={Clock01Icon} size={18} className="shrink-0 text-primary" />
                <div>{spot.hours.map((h) => <p key={h}>{h}</p>)}</div>
              </div>
            )}
            {spot.description && (
              <div>
                <h3 className="mb-1 text-title-md font-semibold text-on-surface">{t.pages.spot.about}</h3>
                <p className="text-body-sm whitespace-pre-line text-on-surface-variant">{spot.description}</p>
              </div>
            )}
            <div className="mt-auto flex flex-wrap gap-2 pt-1">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${location}, ${areaLabel}`)}`}
                target="_blank"
                rel="noreferrer"
                className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-on-surface px-4 text-label-md font-semibold text-surface"
              >
                <HugeiconsIcon icon={Route01Icon} size={16} /> {t.review.directions}
              </a>
              {spot.phone ? (
                <a
                  href={`tel:${spot.phone.replace(/[^+\d]/g, "")}`}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-outline-variant/60 px-4 text-label-md font-semibold text-on-surface"
                >
                  <HugeiconsIcon icon={CallIcon} size={16} /> {spot.phone}
                </a>
              ) : (
                <span className="flex h-10 items-center justify-center rounded-lg border border-outline-variant/40 px-4 text-label-md text-outline">
                  {t.review.noPhone}
                </span>
              )}
            </div>
          </div>
        </Panel>

        <h2 className="mb-4 font-heading text-headline-sm font-semibold text-on-surface">{t.pages.spot.dishes}</h2>
        {reviews.length === 0 ? (
          <p className="rounded-xl bg-surface-container-lowest p-8 text-center text-on-surface-variant">{t.pages.spot.empty}</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {reviews.map((r) => (
              <ReviewCard key={r.slug} review={r} />
            ))}
          </div>
        )}
      </Container>
    </FreshOnNavigate>
  );
}

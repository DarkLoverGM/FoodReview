import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Camera01Icon, FireIcon, Location01Icon, StarIcon, Timer02Icon } from "@hugeicons/core-free-icons";
import type { Review } from "@/app/interface/Review";
import Avatar from "./Avatar";
import { SaveButton } from "./ToggleButtons";
import { Container } from "./ui";
import { getI18n } from "@/app/i18n/server";

// "Today's Editors' Pick" hero at the top of the feed.
export default async function Spotlight({ review }: { review: Review }) {
  const { t, href: localize } = await getI18n();
  const href = localize(`/reviews/${review.slug}`);
  return (
    <Container className="pt-4 pb-6">
      <div className="relative overflow-hidden rounded-2xl bg-surface-container-lowest shadow-md">
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-primary-fixed/30 blur-3xl" />
        <div className="pointer-events-none absolute right-1/3 bottom-0 size-80 rounded-full bg-secondary-fixed/40 blur-3xl" />

        <div className="relative grid items-center gap-6 p-4 sm:p-6 lg:grid-cols-12 lg:p-10">
          <div className="z-10 flex flex-col items-start lg:col-span-7">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-label-md font-semibold tracking-wider text-on-primary uppercase shadow-sm">
                <HugeiconsIcon icon={FireIcon} size={15} /> {t.spotlight.pick}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary-fixed px-2.5 py-1 text-label-sm font-bold text-on-secondary-fixed">
                <HugeiconsIcon icon={StarIcon} size={14} fill="currentColor" /> {review.rating} ★ {t.spotlight.exceptional}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-container-high px-2.5 py-1 text-label-sm font-bold text-on-surface-variant">
                <HugeiconsIcon icon={Location01Icon} size={14} className="text-primary" /> {review.neighborhood}
              </span>
            </div>

            <h1 className="mb-1 font-heading text-[28px] leading-tight font-bold tracking-tight text-on-surface md:text-headline-lg">
              <Link href={href} className="hover:text-primary">{review.dish}</Link>
            </h1>
            <p className="mb-2 text-title-lg font-medium text-primary">{t.spotlight.at(review.spot)}</p>
            <p className="mb-4 max-w-xl text-on-surface-variant">&ldquo;{review.quote}&rdquo;</p>

            <div className="mb-6 flex flex-wrap items-center gap-2">
              {review.tags.map((t, i) => (
                <span
                  key={t}
                  className={
                    i === 0
                      ? "rounded-lg bg-primary-fixed px-2.5 py-1 text-label-md font-semibold text-on-primary-fixed"
                      : "rounded-lg bg-surface-container px-2.5 py-1 text-label-md font-semibold text-on-surface-variant"
                  }
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="flex w-full flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-3">
                <Avatar author={review.author} size={40} className="shadow-sm" />
                <div className="flex flex-col">
                  <span className="text-title-md leading-tight font-semibold text-on-surface">{review.author.name}</span>
                  <span className="text-label-sm font-bold text-outline">{review.author.title}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <SaveButton slug={review.slug} size={20} className="size-10 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-high" />
                <Link
                  href={href}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-title-md font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container"
                >
                  {t.common.readFullDispatch}
                  <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
                </Link>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <Link href={href} className="group relative block aspect-[4/3] overflow-hidden rounded-xl shadow-lg">
              <Image
                src={review.image}
                alt={review.dish}
                fill
                preload
                sizes="(min-width: 1024px) 480px, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-on-background/70 via-transparent to-transparent" />
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between text-on-primary">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 whitespace-nowrap rounded-md bg-on-background/60 px-2.5 py-1 text-[13px] font-medium backdrop-blur-md">
                    <HugeiconsIcon icon={Camera01Icon} size={15} className="text-secondary-fixed" /> {t.spotlight.photos(6)}
                  </span>
                  <span className="flex items-center gap-1 whitespace-nowrap rounded-md bg-on-background/60 px-2.5 py-1 text-[13px] font-medium backdrop-blur-md">
                    <HugeiconsIcon icon={Timer02Icon} size={15} className="text-primary-fixed" /> {t.spotlight.wait(22)}
                  </span>
                </div>
                {review.badge && (
                  <span className="hidden whitespace-nowrap rounded-md bg-primary px-2.5 py-1 text-label-sm font-bold tracking-wide uppercase shadow-sm sm:block">{review.badge}</span>
                )}
              </div>
            </Link>
          </div>
        </div>
      </div>
    </Container>
  );
}

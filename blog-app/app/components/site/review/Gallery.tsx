"use client";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import type { Review } from "@/app/interface/Review";
import { useI18n } from "@/app/i18n/client";
import { commentsQuery } from "@/app/lib/queries";
import HeroCaption from "./gallery/HeroCaption";
import Carousel, { type GallerySlide } from "./gallery/Carousel";

// Infinite horizontal carousel: the hero photo + the review's gallery photos + live community comment photos.
export default function Gallery({ review }: { review: Review }) {
  const { t, lang } = useI18n();
  const d = review.detail;
  // Shares the TanStack Query cache populated by Discussion: posting a comment with a photo adds it here live.
  const { data: liveComments } = useQuery({
    ...commentsQuery(lang, review.slug),
    enabled: false,
  });

  const seen = new Set<string>([review.image]);
  const slides: GallerySlide[] = [{ src: review.image, caption: review.dish, hero: true }];
  const addSlide = (src: string, caption: string) => {
    if (!src || seen.has(src)) return;
    seen.add(src);
    slides.push({ src, caption });
  };

  for (const g of d?.gallery ?? []) addSlide(g.src, g.caption);
  for (const g of review.gallery ?? []) addSlide(g.src, g.caption);
  for (const c of liveComments ?? []) {
    if (c.photo?.src) addSlide(c.photo.src, c.photo.caption || t.discussion.photoAlt(c.author.name));
  }

  if (slides.length === 1) {
    return (
      <div className="relative mb-6 aspect-[4/3] overflow-hidden rounded-2xl bg-surface-container sm:aspect-[16/10] lg:aspect-[21/9]">
        <Image
          src={review.image}
          alt={review.dish}
          fill
          preload
          sizes="(min-width: 1280px) 1216px, 100vw"
          className="object-cover"
        />
        <HeroCaption review={review} />
      </div>
    );
  }

  return (
    <Carousel
      review={review}
      slides={slides}
      labels={t.review}
      photoCountLabel={t.spotlight.photos(slides.length)}
    />
  );
}

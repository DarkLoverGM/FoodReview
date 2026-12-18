import type { Review } from "@/app/interface/Review";

export default function HeroCaption({ review }: { review: Review }) {
  const d = review.detail;
  return (
    <>
      <div className="absolute inset-0 bg-gradient-to-t from-on-background/80 via-on-background/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-on-primary">
        {d?.heroCaption ? (
          <>
            <span className="mb-1 inline-block rounded-md bg-surface-container-lowest/20 px-2 py-0.5 text-label-sm font-bold backdrop-blur-md">
              {d.heroCaption.kicker}
            </span>
            <h2 className="font-heading text-headline-sm font-semibold text-white">{d.heroCaption.title}</h2>
            <p className="hidden max-w-xl text-body-sm text-white/85 sm:block">{d.heroCaption.text}</p>
          </>
        ) : (
          <h2 className="font-heading text-headline-sm font-semibold text-white">
            {review.spot} · {review.neighborhood}
          </h2>
        )}
      </div>
    </>
  );
}

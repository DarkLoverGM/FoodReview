import { Kicker } from "@/app/components/site/ui";

/** Kicker + title + intro text at the top of each auth page. */
export default function AuthHeading({ kicker, title, text }: { kicker: string; title: string; text: string }) {
  return (
    <div className="mb-8">
      <Kicker>{kicker}</Kicker>
      <h1 className="mt-1 font-heading text-[32px] leading-tight font-bold text-on-surface md:text-headline-lg">{title}</h1>
      <p className="mt-2 text-body-md text-on-surface-variant">{text}</p>
    </div>
  );
}

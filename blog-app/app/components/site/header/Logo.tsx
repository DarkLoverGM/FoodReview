"use client";
import Link from "next/link";
import { useI18n } from "@/app/i18n/client";

export default function Logo({ transitionTypes }: { transitionTypes?: string[] } = {}) {
  const { href } = useI18n();
  return (
    <Link
      href={href("/")}
      transitionTypes={transitionTypes}
      className="flex shrink-0 items-center gap-2"
    >
      <span className="font-heading text-headline-md font-semibold tracking-tight text-on-surface transition-colors hover:text-primary">
        Tastewave
      </span>
      <span className="rounded-full border border-primary/20 bg-primary-fixed px-2.5 py-0.5 text-label-md font-bold text-on-primary-fixed">
        BETA
      </span>
    </Link>
  );
}

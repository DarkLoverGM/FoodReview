"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LOCALE_COOKIE, localeNames, locales, switchLocalePath } from "@/app/i18n/config";
import { useI18n } from "@/app/i18n/client";

/** EN | VI toggle: same page in the other language. Remembers the choice in a cookie for the proxy. */
export default function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, t } = useI18n();
  const pathname = usePathname();
  return (
    <div
      role="group"
      aria-label={t.language.label}
      className={cn("flex shrink-0 rounded-lg bg-surface-container p-0.5", className)}
    >
      {locales.map((l) => (
        <Link
          key={l}
          href={switchLocalePath(pathname, l)}
          hrefLang={l}
          aria-current={l === lang ? "true" : undefined}
          aria-label={t.language.switchTo(localeNames[l])}
          onClick={() => {
            document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
          }}
          className={cn(
            "rounded-md px-2.5 py-1.5 text-label-md font-bold uppercase transition-colors",
            l === lang
              ? "bg-surface-container-lowest text-on-surface shadow-xs"
              : "text-on-surface-variant hover:text-on-surface",
          )}
        >
          {l}
        </Link>
      ))}
    </div>
  );
}

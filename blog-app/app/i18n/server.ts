import { lang as rootLang } from "next/root-params";
import { notFound } from "next/navigation";
import { fetchContent } from "@/app/lib/api";
import { withHelpers } from "@/app/lib/content";
import { hasLocale, localeHref } from "./config";
import { getDictionary } from "./dictionaries";

/**
 * Lightweight locale helpers for Server Components that don't need API content
 * (e.g. auth pages). Keeps their cache lifetime independent of `fetchContent()`.
 */
export async function getStaticI18n() {
  const lang = await rootLang();
  if (!hasLocale(lang)) notFound();
  return {
    lang,
    t: getDictionary(lang),
    href: (path: string) => localeHref(lang, path),
  };
}

/**
 * Locale-aware helpers for Server Components. Reads `[lang]` via next/root-params,
 * so pages and components don't need the locale passed down as a prop.
 * `content` comes from the njs API (cached with "use cache", see app/lib/api.ts).
 * Client Components use `useI18n()` from ./client instead.
 */
export async function getI18n() {
  const base = await getStaticI18n();
  return {
    ...base,
    content: withHelpers(await fetchContent(base.lang)),
  };
}

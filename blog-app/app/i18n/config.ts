// Shared by the proxy, Server Components and Client Components (no server-only imports here).

export const locales = ["en", "vi"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** Cookie set by the language switcher; the proxy prefers it over Accept-Language. */
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const localeNames: Record<Locale, string> = { en: "English", vi: "Tiếng Việt" };

export const hasLocale = (value: string | undefined | null): value is Locale =>
  !!value && (locales as readonly string[]).includes(value);

/** Prefixes an app path with the locale: ("vi", "/spots") -> "/vi/spots", ("en", "/") -> "/en". */
export function localeHref(lang: Locale, path: string) {
  if (path.startsWith("#") || /^[a-z]+:/i.test(path)) return path; // anchors / external links
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

/** Same page in another language: "/en/reviews/x" -> "/vi/reviews/x". */
export function switchLocalePath(pathname: string, to: Locale) {
  const [, first, ...rest] = pathname.split("/");
  const tail = hasLocale(first) ? rest : [first, ...rest].filter(Boolean);
  return ["", to, ...tail].join("/").replace(/\/$/, "") || `/${to}`;
}

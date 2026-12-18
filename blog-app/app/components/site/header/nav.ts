import { useI18n } from "@/app/i18n/client";

export function useNavLinks() {
  const { t, href } = useI18n();
  return [
    { label: t.header.nav.feed, href: href("/") },
    { label: t.header.nav.spots, href: href("/spots") },
  ];
}

/** The home link is active only on the home page; the others also on their sub-pages (/spots/x). */
export const isActiveNav = (pathname: string, link: string, home: string) =>
  link === home ? pathname === home : pathname === link || pathname.startsWith(`${link}/`);

export const HEADER_DROPDOWN_CLASS =
  "absolute top-full right-0 z-50 mt-2 overflow-hidden rounded-xl border border-outline-variant/40 bg-surface-container-lowest shadow-lg";

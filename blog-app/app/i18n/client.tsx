"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { ContentBundle } from "@/app/interface/Review";
import { withHelpers } from "@/app/lib/content";
import { localeHref, type Locale } from "./config";
import { getDictionary } from "./dictionaries";

const LocaleContext = createContext<{ lang: Locale; content: ContentBundle } | null>(null);

/**
 * Set once in the root layout with the locale and the API content fetched there,
 * so Client Components read the same data as the server without fetching again.
 */
export function I18nProvider({ lang, content, children }: { lang: Locale; content: ContentBundle; children: ReactNode }) {
  const value = useMemo(() => ({ lang, content }), [lang, content]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/** Client-side counterpart of `getI18n()` in ./server.ts. */
export function useI18n() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  const { lang, content } = ctx;
  return useMemo(
    () => ({
      lang,
      t: getDictionary(lang),
      content: withHelpers(content),
      href: (path: string) => localeHref(lang, path),
    }),
    [lang, content],
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Geist_Mono, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "../globals.css";
import { cn } from "@/lib/utils";
import { hasLocale, localeHref, locales } from "@/app/i18n/config";
import { getDictionary } from "@/app/i18n/dictionaries";
import { I18nProvider } from "@/app/i18n/client";
import { fetchContent } from "@/app/lib/api";
import QueryProvider from "@/app/components/providers/QueryProvider";

// Fonts from the Tastewave design: Playfair Display for editorial headlines, Plus Jakarta Sans for UI/body.
// The "vietnamese" subset adds the glyphs for diacritics (ă, ơ, ư, ạ, ế, ...).
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin", "vietnamese"], variable: "--font-sans" });
const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-heading",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Prerender every locale (required for root params with Cache Components).
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: { default: t.meta.siteTitle, template: "%s | Tastewave" },
    description: t.meta.description,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, localeHref(l, "/")])) },
  };
}

// Root layout: lives under [lang] so <html lang> matches the URL (/en, /vi).
export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  // Review content from the njs API, handed to Client Components through <I18nProvider>.
  const content = await fetchContent(lang);

  return (
    <html
      lang={lang}
      className={cn("h-full", "antialiased", "font-sans", geistMono.variable, jakarta.variable, playfair.variable)}
    >
      <body className="min-h-full flex flex-col">
        <I18nProvider lang={lang} content={content}>
          <QueryProvider>{children}</QueryProvider>
        </I18nProvider>
      </body>
    </html>
  );
}

import Link from "next/link";
import Header from "@/app/components/site/Header";
import Footer from "@/app/components/site/Footer";
import { getI18n } from "@/app/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t.meta.notFound };
}

// Renders outside the (site) group layout, so it adds the header/footer itself.
export default async function NotFound() {
  const { t, href } = await getI18n();
  return (
    <>
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 pt-32 pb-16">
        <div className="max-w-md text-center">
          <p className="mb-2 text-label-sm font-bold tracking-wider text-primary uppercase">{t.notFound.kicker}</p>
          <h1 className="mb-3 font-heading text-headline-lg font-bold text-on-surface">{t.notFound.title}</h1>
          <p className="mb-6 text-on-surface-variant">{t.notFound.text}</p>
          <Link href={href("/")} className="inline-flex h-10 items-center rounded-lg bg-primary px-5 text-title-md font-semibold text-on-primary hover:bg-primary-container">
            {t.notFound.back}
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}

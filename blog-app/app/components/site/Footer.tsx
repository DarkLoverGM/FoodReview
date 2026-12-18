import Link from "next/link";
import { getStaticI18n } from "@/app/i18n/server";
import { Container } from "./ui";
import NewsletterForm from "./NewsletterForm";

export default async function Footer() {
  const { t, href } = await getStaticI18n();
  return (
    <footer className="mt-16 border-t border-outline-variant/30 bg-surface-container-lowest">
      <Container className="py-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="mb-3 flex items-center gap-2">
              <span className="font-heading text-headline-sm font-semibold text-on-surface">Tastewave</span>
              <span className="rounded-full bg-secondary-fixed px-2 py-0.5 text-label-sm font-bold text-on-secondary-fixed">{t.footer.club}</span>
            </div>
            <p className="mb-4 max-w-sm text-body-sm text-on-surface-variant">
              {t.footer.about}
            </p>
            <div className="flex gap-4 text-label-md font-semibold text-primary">
              <Link href={href("/about#guidelines")} className="underline-offset-4 hover:underline">{t.footer.guidelines}</Link>
              <Link href={href("/about#standards")} className="underline-offset-4 hover:underline">{t.footer.standards}</Link>
            </div>
          </div>

          <div className="md:col-span-3"></div>

          <div className="md:col-span-4">
            <h3 className="mb-3 text-title-md font-semibold text-on-surface">{t.footer.digest}</h3>
            <p className="mb-4 text-body-sm text-on-surface-variant">
              {t.footer.digestText}
            </p>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-outline-variant/30 pt-6 text-body-sm text-on-surface-variant md:flex-row md:justify-between">
          <p>{t.footer.copyright}</p>
          <div className="flex gap-6">
            <Link href={href("/about#privacy")} className="hover:text-on-surface">{t.footer.privacy}</Link>
            <Link href={href("/about#terms")} className="hover:text-on-surface">{t.footer.terms}</Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}

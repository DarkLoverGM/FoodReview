import SpotList from "@/app/components/site/SpotList";
import { Container, Kicker } from "@/app/components/site/ui";
import { getI18n } from "@/app/i18n/server";
import FreshOnNavigate from "@/app/components/site/FreshOnNavigate";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t.meta.spots };
}

/** Directory of every spot (restaurant / stall); each one opens /spots/[slug]. */
export default async function SpotsPage() {
  const { t } = await getI18n();
  return (
    <FreshOnNavigate>
      <Container className="pt-8">
        <div className="mb-6">
          <Kicker>{t.pages.spots.kicker}</Kicker>
          <h1 className="font-heading text-[32px] font-bold text-on-surface md:text-headline-lg">{t.pages.spots.title}</h1>
          <p className="text-on-surface-variant">{t.pages.spots.text}</p>
        </div>
        <SpotList />
      </Container>
    </FreshOnNavigate>
  );
}

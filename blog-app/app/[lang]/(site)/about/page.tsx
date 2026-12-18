import { Container, Kicker, Panel } from "@/app/components/site/ui";
import FreshOnNavigate from "@/app/components/site/FreshOnNavigate";
import { getI18n } from "@/app/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t.meta.about };
}

/** Guidelines, editorial standards, privacy and terms; the footer links to each section by anchor. */
export default async function AboutPage() {
  const { t } = await getI18n();
  const { sections } = t.pages.about;
  const ids = Object.keys(sections) as (keyof typeof sections)[];

  return (
    <FreshOnNavigate>
      <Container className="pt-8">
        <div className="mb-6">
          <Kicker>{t.pages.about.kicker}</Kicker>
          <h1 className="font-heading text-[32px] font-bold text-on-surface md:text-headline-lg">{t.pages.about.title}</h1>
          <p className="text-on-surface-variant">{t.pages.about.text}</p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <nav className="flex gap-2 overflow-x-auto lg:sticky lg:top-24 lg:col-span-3 lg:flex-col">
            {ids.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                className="shrink-0 rounded-lg bg-surface-container-lowest px-4 py-2.5 text-label-md font-semibold text-on-surface-variant shadow-sm transition-colors hover:text-primary"
              >
                {sections[id].title}
              </a>
            ))}
          </nav>
          <div className="flex flex-col gap-4 lg:col-span-9">
            {ids.map((id) => (
              <Panel key={id} id={id} className="scroll-mt-28 target:ring-2 target:ring-primary/40">
                <h2 className="mb-3 font-heading text-headline-sm font-semibold text-on-surface">{sections[id].title}</h2>
                <ul className="list-disc space-y-2 pl-5 text-body-md text-on-surface-variant">
                  {sections[id].body.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </Panel>
            ))}
          </div>
        </div>
      </Container>
    </FreshOnNavigate>
  );
}

import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Medal01Icon } from "@hugeicons/core-free-icons";
import { Container, Kicker, Panel } from "@/app/components/site/ui";
import Avatar from "@/app/components/site/Avatar";
import { FollowButton } from "@/app/components/site/ToggleButtons";
import FreshOnNavigate from "@/app/components/site/FreshOnNavigate";
import { getI18n } from "@/app/i18n/server";
import type { Author, Review } from "@/app/interface/Review";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t.meta.foodies };
}

/** Leaderboard of every review author, built from the review data (most reviews first). */
export default async function FoodiesPage() {
  const { t, href, content } = await getI18n();

  const byAuthor = new Map<string, { author: Author; reviews: Review[] }>();
  for (const r of content.reviews) {
    const entry = byAuthor.get(r.author.id) ?? { author: r.author, reviews: [] };
    entry.reviews.push(r);
    byAuthor.set(r.author.id, entry);
  }
  const foodies = [...byAuthor.values()]
    .map(({ author, reviews }) => ({
      author,
      count: reviews.length,
      likes: reviews.reduce((sum, r) => sum + r.likes, 0),
      avg: (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1),
      recent: [...reviews].sort((a, b) => a.recency - b.recency).slice(0, 3),
    }))
    .sort((a, b) => b.count - a.count || b.likes - a.likes);

  return (
    <FreshOnNavigate>
      <Container className="pt-8">
        <div className="mb-6">
          <Kicker>{t.pages.foodies.kicker}</Kicker>
          <h1 className="font-heading text-[32px] font-bold text-on-surface md:text-headline-lg">{t.pages.foodies.title}</h1>
          <p className="text-on-surface-variant">{t.pages.foodies.text}</p>
        </div>

        <ol className="grid gap-4 md:grid-cols-2">
          {foodies.map((f, i) => (
            <li key={f.author.id}>
              <Panel className="flex h-full flex-col gap-4 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="w-6 text-title-lg font-semibold text-outline">{i + 1}</span>
                    <Avatar author={f.author} size={48} />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1 truncate text-title-md font-semibold text-on-surface">
                        {f.author.name}
                        {i < 3 && <HugeiconsIcon icon={Medal01Icon} size={16} className="shrink-0 text-secondary" />}
                      </p>
                      <p className="text-label-sm font-bold text-outline">
                        {t.foodies.reviews(f.count)} · {t.foodies.likes(f.likes)} · {t.foodies.avg(f.avg)}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 whitespace-nowrap">
                    <FollowButton authorId={f.author.id} />
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-label-sm font-bold tracking-wider text-outline uppercase">{t.foodies.recent}</p>
                  <ul className="space-y-2">
                    {f.recent.map((r) => (
                      <li key={r.slug}>
                        <Link
                          href={href(`/reviews/${r.slug}`)}
                          className="flex items-center gap-3 rounded-lg p-1 transition-colors hover:bg-surface-container-low"
                        >
                          <Image src={r.image} alt="" width={48} height={48} className="size-12 shrink-0 rounded-md object-cover" />
                          <span className="min-w-0">
                            <span className="block truncate text-body-sm font-semibold text-on-surface">{r.dish}</span>
                            <span className="block truncate text-label-sm text-on-surface-variant">
                              {r.spot} · ★ {r.rating}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </Panel>
            </li>
          ))}
        </ol>
      </Container>
    </FreshOnNavigate>
  );
}

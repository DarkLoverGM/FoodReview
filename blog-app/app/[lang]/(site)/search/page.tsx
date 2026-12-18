import { Suspense } from "react";
import ReviewFeed from "@/app/components/site/ReviewFeed";
import FeedSidebar from "@/app/components/site/FeedSidebar";
import { Container, Kicker } from "@/app/components/site/ui";
import { getI18n } from "@/app/i18n/server";
import FreshOnNavigate from "@/app/components/site/FreshOnNavigate";
import type { SortKey } from "@/app/lib/queries";

const SORTS: SortKey[] = ["trending", "recent", "rating", "closest"];

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t.meta.search };
}

/** Reads ?spot= and ?sort= (request-time data), so it streams inside a Suspense boundary. */
async function SearchFeed({ searchParams }: { searchParams: PageProps<"/[lang]/search">["searchParams"] }) {
  const { spot, sort } = await searchParams;
  const { content } = await getI18n();
  const initialSpot = typeof spot === "string" && spot ? spot : null;
  // ?sort=rating: "See all, by score" from the home page's top rated section
  const initialSort = SORTS.find((s) => s === sort) ?? "trending";
  // `key` resets the feed's filters when the spot or sort changes.
  return (
    <ReviewFeed
      key={`${initialSpot ?? ""}|${initialSort}`}
      reviews={content.reviews}
      initialSpot={initialSpot}
      initialSort={initialSort}
    />
  );
}

/** Search & filter page: the full feed with every filter (meal time, category, distance, rating, price, ?spot=, ?sort=). */
export default async function SearchPage({ searchParams }: PageProps<"/[lang]/search">) {
  const { t, content } = await getI18n();
  return (
    <FreshOnNavigate>
      <Container className="pt-8">
        <div className="mb-6">
          <Kicker>{t.pages.search.kicker}</Kicker>
          <h1 className="font-heading text-[32px] font-bold text-on-surface md:text-headline-lg">{t.pages.search.title}</h1>
          <p className="text-on-surface-variant">{t.pages.search.text}</p>
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <Suspense fallback={<ReviewFeed reviews={content.reviews} />}>
              <SearchFeed searchParams={searchParams} />
            </Suspense>
          </div>
          <div className="min-w-0 lg:col-span-4 lg:self-stretch">
            <FeedSidebar />
          </div>
        </div>
      </Container>
    </FreshOnNavigate>
  );
}

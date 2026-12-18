import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReviewHeader from "@/app/components/site/review/ReviewHeader";
import Gallery from "@/app/components/site/review/Gallery";
import ReviewBody from "@/app/components/site/review/ReviewBody";
import Discussion from "@/app/components/site/review/Discussion";
import DetailSidebar, { LocationPanel } from "@/app/components/site/review/DetailSidebar";
import ReviewTabs from "@/app/components/site/review/ReviewTabs";
import { Container } from "@/app/components/site/ui";
import { fetchReviewComments, fetchReviewSlugs } from "@/app/lib/api";
import { getI18n } from "@/app/i18n/server";
import FreshOnNavigate from "@/app/components/site/FreshOnNavigate";

// Cache Components requires at least one param; we prerender every review (for each locale from the root layout).
export async function generateStaticParams() {
  const slugs = await fetchReviewSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/reviews/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { t, content } = await getI18n();
  const review = content.getReview(slug);
  if (!review) return {};
  return { title: t.meta.reviewTitle(review.dish, review.spot), description: review.quote };
}

export default async function ReviewPage({ params }: PageProps<"/[lang]/reviews/[slug]">) {
  const { slug } = await params;
  const { t, lang, content } = await getI18n();
  const review = content.getReview(slug);
  if (!review) notFound();

  const initialComments = await fetchReviewComments(lang, review.slug);
  const neighborhood = review.neighborhood.split(",")[0];

  return (
    <FreshOnNavigate>
      <Container className="pt-6">
        <ReviewHeader review={review} />
        <Gallery review={review} />

        <ReviewTabs
          label={t.pages.review.sections}
          sidebar={<DetailSidebar review={review} showLocation={false} />}
          tabs={[
            { key: "review", label: t.pages.review.tabs.review, content: <ReviewBody review={review} /> },
            {
              key: "community",
              label: t.pages.review.tabs.community,
              anchors: ["discussion", "submit-review", "comment-*"],
              content: (
                <Discussion
                  slug={review.slug}
                  initialComments={initialComments}
                  totalLogs={review.detail?.totalLogs ?? review.comments}
                  neighborhood={neighborhood}
                />
              ),
            },
            {
              key: "location",
              label: t.pages.review.tabs.location,
              anchors: ["map-section"],
              content: <LocationPanel review={review} />,
            },
          ]}
        />
      </Container>
    </FreshOnNavigate>
  );
}

import ReviewFeed from "@/app/components/site/ReviewFeed";
import TopRated from "@/app/components/site/TopRated";
import FeedSidebar from "@/app/components/site/FeedSidebar";
import { Container } from "@/app/components/site/ui";
import { getI18n } from "@/app/i18n/server";
import FreshOnNavigate from "@/app/components/site/FreshOnNavigate";

export default async function HomeFeedPage() {
  const { content } = await getI18n();
  return (
    <FreshOnNavigate>
      <Container className="grid items-start gap-6 lg:grid-cols-12 mt-2">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
          <TopRated />
          <ReviewFeed reviews={content.reviews} filters={false} />
        </div>
        <div className="min-w-0 lg:col-span-4 lg:self-stretch">
          <FeedSidebar />
        </div>
      </Container>
    </FreshOnNavigate>
  );
}

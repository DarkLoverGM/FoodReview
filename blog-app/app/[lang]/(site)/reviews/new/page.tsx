import { Suspense } from "react";
import PostBite from "@/app/components/site/PostBite";
import { Container, Kicker } from "@/app/components/site/ui";
import { getI18n } from "@/app/i18n/server";
import FreshOnNavigate from "@/app/components/site/FreshOnNavigate";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t.meta.newReview };
}

export default async function NewReviewPage() {
  const { t } = await getI18n();
  return (
    <FreshOnNavigate>
      <Container className="pt-8">
        <div className="mb-6">
          <Kicker>{t.pages.newReview.kicker}</Kicker>
          <h1 className="font-heading text-[32px] font-bold text-on-surface md:text-headline-lg">{t.pages.newReview.title}</h1>
          <p className="text-on-surface-variant">{t.pages.newReview.text}</p>
        </div>
        {/* PostBite reads ?spot= (request-time), so it renders inside Suspense */}
        <Suspense fallback={<div className="h-[600px] animate-pulse rounded-2xl bg-surface-container-lowest" />}>
          <PostBite />
        </Suspense>
      </Container>
    </FreshOnNavigate>
  );
}

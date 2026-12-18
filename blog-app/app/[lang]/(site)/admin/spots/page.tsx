import { Suspense } from "react";
import { notFound } from "next/navigation";
import SpotAdmin from "@/app/components/admin/SpotAdmin";
import { Container, Kicker } from "@/app/components/site/ui";
import { ApiError, apiSend } from "@/app/lib/api";
import { getSessionToken } from "@/app/lib/session";
import { getI18n } from "@/app/i18n/server";
import type { Spot } from "@/app/interface/Review";
import type { SessionUser } from "@/app/interface/Session";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t.meta.adminSpots, robots: { index: false } };
}

/**
 * Admins only: anyone else gets the 404 page (the API checks the role again on every write).
 * Reads the session cookie and the live spot list (request-time), so it streams inside Suspense.
 */
async function AdminSpots() {
  const token = await getSessionToken();
  if (!token) notFound();
  let spots: Spot[];
  try {
    const me = await apiSend<{ user: SessionUser }>("/auth/me", { method: "GET", token });
    if (!me.user.isAdmin) notFound();
    spots = await apiSend<Spot[]>("/spots", { method: "GET" });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) notFound();
    throw err;
  }
  return <SpotAdmin initialSpots={spots} />;
}

export default async function AdminSpotsPage() {
  const { t } = await getI18n();
  return (
    <Container className="pt-8">
      <div className="mb-6">
        <Kicker>{t.pages.adminSpots.kicker}</Kicker>
        <h1 className="font-heading text-[32px] font-bold text-on-surface md:text-headline-lg">{t.pages.adminSpots.title}</h1>
        <p className="max-w-3xl text-on-surface-variant">{t.pages.adminSpots.text}</p>
      </div>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-surface-container-lowest" />}>
        <AdminSpots />
      </Suspense>
    </Container>
  );
}

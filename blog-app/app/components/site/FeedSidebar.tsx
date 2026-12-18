import { getI18n } from "@/app/i18n/server";
import PostBiteCard from "./sidebar/PostBiteCard";
import TopFoodies from "./sidebar/TopFoodies";
import TastingDebates from "./sidebar/TastingDebates";
import TastingDensity from "./sidebar/TastingDensity";

export default async function FeedSidebar() {
  const { t, href, content } = await getI18n();
  return (
    <aside className="flex h-full flex-col gap-6">
      <PostBiteCard t={t} href={href} />
      <TopFoodies />
      <TastingDebates t={t} href={href} debates={content.debates} />
      <TastingDensity t={t} href={href} />
    </aside>
  );
}

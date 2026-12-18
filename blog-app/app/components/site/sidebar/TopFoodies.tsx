"use client";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Medal01Icon } from "@hugeicons/core-free-icons";
import type { Author, Foodie } from "@/app/interface/Review";
import { useI18n } from "@/app/i18n/client";
import { useTasteStore } from "@/app/store/useTasteStore";
import Avatar from "../Avatar";
import FollowButton from "../buttons/FollowButton";
import Panel from "../ui/Panel";

const TOP_COUNT = 3;

/**
 * Top Foodies sidebar widget: computed from real reviews + live likes in the store
 * so its rankings, review counts, and like totals always match /foodies exactly.
 */
export default function TopFoodies() {
  const { t, href, content, lang } = useI18n();
  const user = useTasteStore((s) => s.user);
  const liked = useTasteStore((s) => s.liked);
  const likeCounts = useTasteStore((s) => s.likeCounts);

  const byAuthor = new Map<string, { author: Author; bites: number; likes: number }>();
  for (const r of content.reviews) {
    const liveLikes = (likeCounts[r.slug] ?? r.likes) + (user === null && liked.includes(r.slug) ? 1 : 0);
    const cur = byAuthor.get(r.author.id);
    if (cur) {
      cur.bites += 1;
      cur.likes += liveLikes;
    } else {
      byAuthor.set(r.author.id, { author: r.author, bites: 1, likes: liveLikes });
    }
  }
  const topFoodies: Foodie[] = [...byAuthor.values()]
    .sort((a, b) => b.bites - a.bites || b.likes - a.likes)
    .slice(0, TOP_COUNT)
    .map((f, i) => ({
      author: f.author,
      bites: f.bites,
      likes: f.likes.toLocaleString(lang),
      ...(i === 0 && { topBadge: true }),
    }));

  return (
    <Panel>
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="text-title-lg font-semibold text-on-surface">{t.sidebar.topFoodies}</h3>
          <p className="text-label-sm font-bold text-outline">{t.sidebar.topFoodiesText}</p>
        </div>
        <Link href={href("/foodies")} className="text-label-md font-semibold text-primary hover:underline">
          {t.sidebar.viewAll}
        </Link>
      </div>
      <ol className="space-y-4">
        {topFoodies.map((f, i) => (
          <li key={f.author.id} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-4 text-title-md font-semibold text-outline">{i + 1}</span>
              <Avatar author={f.author} size={40} />
              <div>
                <div className="flex items-center gap-1">
                  <span className="text-title-md font-semibold text-on-surface">{f.author.name}</span>
                  {f.topBadge && (
                    <HugeiconsIcon icon={Medal01Icon} size={16} className="text-secondary" aria-label={t.sidebar.topFoodie} />
                  )}
                </div>
                <span className="text-label-sm font-bold text-outline">{t.sidebar.foodieStats(f.bites, f.likes)}</span>
              </div>
            </div>
            <FollowButton authorId={f.author.id} />
          </li>
        ))}
      </ol>
    </Panel>
  );
}

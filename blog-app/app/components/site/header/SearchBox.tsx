"use client";
import { usePathname, useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { useTasteStore } from "@/app/store/useTasteStore";
import { useI18n } from "@/app/i18n/client";

export default function SearchBox({ className }: { className?: string }) {
  const query = useTasteStore((s) => s.query);
  const setQuery = useTasteStore((s) => s.setQuery);
  const pathname = usePathname();
  const router = useRouter();
  const { t, href } = useI18n();
  return (
    <form
      role="search"
      className={cn("relative flex-1", className)}
      onSubmit={(e) => {
        e.preventDefault();
        // A typed search means "anywhere in the day": stop following the clock so matches aren't hidden.
        const store = useTasteStore.getState();
        if (store.query.trim() && store.timeSlot === "now") store.setTimeSlot("all");
        // Filtering lives on the results page; jump there so results are visible.
        if (pathname !== href("/search")) router.push(href("/search"));
      }}
    >
      <HugeiconsIcon
        icon={Search01Icon}
        size={20}
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-outline"
      />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t.header.search}
        aria-label={t.header.searchLabel}
        className="h-11 w-full rounded-lg border border-outline-variant/50 bg-surface pr-3 pl-11 text-body-md text-on-surface transition-colors placeholder:text-outline focus:border-primary focus:bg-surface-container-lowest focus:outline-none"
      />
    </form>
  );
}

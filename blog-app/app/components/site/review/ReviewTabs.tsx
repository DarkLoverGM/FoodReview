"use client";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type ReviewTab = {
  key: string;
  label: string;
  content: ReactNode;
  /** Element ids inside this tab; links like `#discussion` open the tab and then scroll to them.
   *  An entry ending in `*` matches by prefix (`comment-*` → `#comment-c1`). */
  anchors?: string[];
};

// Review page sections shown one at a time, sliding left/right like a carousel,
// instead of one long page that tab links jump down through.
export default function ReviewTabs({ tabs, label, sidebar }: { tabs: ReviewTab[]; label: string; sidebar: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const [[index, dir], setState] = useState<[number, 1 | -1]>([0, 1]);
  const navRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Anchor to scroll to once the incoming panel has mounted.
  const pendingAnchor = useRef<string | null>(null);

  const select = useCallback((next: number) => {
    setState(([cur]) => (next === cur ? [cur, 1] : [next, next > cur ? 1 : -1]));
  }, []);

  const scrollToAnchor = useCallback(() => {
    const id = pendingAnchor.current;
    pendingAnchor.current = null;
    const el = id ? document.getElementById(id) : null;
    if (!el) return;
    el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    // CSS :target doesn't apply to elements rendered after the hash changed (client navigation),
    // so flag the target briefly; components style it with `data-highlight:`.
    el.setAttribute("data-highlight", "");
    setTimeout(() => el.removeAttribute("data-highlight"), 2500);
  }, [reduceMotion]);

  // Slide the newly shown panel in from the side it came from, then finish any pending anchor scroll.
  const firstRender = useRef(true);
  useEffect(() => {
    scrollToAnchor();
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const el = panelRefs.current[index];
    if (!el || reduceMotion) return;
    const controls = animate(el, { x: [dir * 48, 0], opacity: [0, 1] }, { duration: 0.3, ease: "easeOut" });
    return () => controls.stop();
  }, [index, dir, reduceMotion, scrollToAnchor]);

  // Same-page links (`#map-section` in the header, a shared `#discussion` URL) switch to the tab that holds them.
  useEffect(() => {
    const matches = (anchor: string, id: string) => (anchor.endsWith("*") ? id.startsWith(anchor.slice(0, -1)) : anchor === id);
    const tabFor = (id: string) => tabs.findIndex((t) => t.key === id || t.anchors?.some((a) => matches(a, id)));

    const open = (id: string) => {
      const i = tabFor(id);
      if (i === -1) return false;
      pendingAnchor.current = id;
      select(i);
      // Already on that tab the effect above won't re-run, so scroll on the next frame.
      requestAnimationFrame(scrollToAnchor);
      return true;
    };

    const safeDecode = (raw: string) => {
      try {
        return decodeURIComponent(raw);
      } catch {
        return raw;
      }
    };

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href^='#']");
      if (!a) return;
      const id = safeDecode(a.getAttribute("href")!.slice(1));
      if (open(id)) {
        e.preventDefault();
        window.history.replaceState(window.history.state, "", `#${id}`);
      }
    };

    const initial = safeDecode(location.hash.slice(1));
    if (initial) requestAnimationFrame(() => open(initial));

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [tabs, select, scrollToAnchor]);

  const onTabClick = (i: number) => {
    select(i);
    window.history.replaceState(window.history.state, "", `#${tabs[i].key}`);
    // Coming from deep inside a long panel: bring the tabs back into view so the new panel starts on screen.
    const nav = navRef.current;
    if (nav && nav.getBoundingClientRect().top < 0) {
      nav.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  };

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  const onKeyDown = (e: KeyboardEvent) => {
    const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const next = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (index + delta + tabs.length) % tabs.length;
    if (!delta && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    onTabClick(next);
    tabRefs.current[next]?.focus();
  };


  return (
    <>
      <nav
        ref={navRef}
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="scrollbar-none mb-6 flex max-w-full scroll-mt-28 overflow-x-auto rounded-lg bg-surface-container p-1 sm:inline-flex"
      >
        {tabs.map((t, i) => {
          const selected = i === index;
          return (
            <button
              key={t.key}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${t.key}`}
              aria-selected={selected}
              aria-controls={`panel-${t.key}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onTabClick(i)}
              className="relative shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-label-md font-semibold sm:px-4"
            >
              {selected && (
                <motion.span
                  layoutId="review-tab-indicator"
                  transition={{ duration: reduceMotion ? 0 : 0.3, ease: "easeInOut" }}
                  className="absolute inset-0 rounded-md bg-surface-container-lowest shadow-sm"
                />
              )}
              <span className={cn("relative", selected ? "text-on-surface" : "text-on-surface-variant hover:text-on-surface")}>
                {t.label}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 overflow-x-clip lg:col-span-8">
          {/* Every panel stays mounted (hidden when inactive) so e.g. a half-written comment survives a tab switch. */}
          {tabs.map((t, i) => (
            <div
              key={t.key}
              ref={(el) => {
                panelRefs.current[i] = el;
              }}
              id={`panel-${t.key}`}
              role="tabpanel"
              aria-labelledby={`tab-${t.key}`}
              hidden={i !== index}
              className="flex flex-col gap-6"
            >
              {t.content}
            </div>
          ))}
        </div>
        <div className="min-w-0 lg:col-span-4">{sidebar}</div>
      </div>
    </>
  );
}

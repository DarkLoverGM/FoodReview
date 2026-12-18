"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Cancel01Icon, DiceFaces05Icon, RefreshIcon, StarIcon } from "@hugeicons/core-free-icons";
import { useI18n } from "@/app/i18n/client";
import type { Review } from "@/app/interface/Review";
import { useTasteStore } from "@/app/store/useTasteStore";
import {
  buildQuestions,
  LIST_STAGGER_MAX,
  MAX_ROUNDS,
  MIN_MATCHES,
  pickQuestion,
  rand,
  RESULT_HOLD_MS,
  shuffle,
  WHEEL_MAX,
  WHEEL_MIN,
  type Option,
  type Phase,
  type Question,
} from "./dish-picker/questions";
import AnswerStage from "./dish-picker/AnswerStage";
import Wheel from "./dish-picker/Wheel";

// "Don't know what to eat?" picker under the sidebar ad.
//
// idle → ask:    up to MAX_ROUNDS random questions, each narrowing the dishes; 2 answers sit
//                left/right, more sit around an ellipse. Only answers that leave enough dishes show.
// ask → chosen:  the clicked answer shrinks and flies to the centre, then joins the picked row
// → suck:        after the last question (or Spin now) a vortex swallows every answer
// suck → spin:   a wheel of random matching dishes pops out of the vortex and spins
// spin → result: the wheel shrinks to the left, the winner shows beside it, the list below,
//                and the page navigates to the winner's review

export default function DishPicker({
  autoStart = false,
  onClose,
}: {
  /** Open straight on the first question (no "start" button). Only for pickers mounted on the client, e.g. after a tap. */
  autoStart?: boolean;
  /** Called by the ✕ button instead of going back to idle (e.g. to close a surrounding modal). */
  onClose?: () => void;
} = {}) {
  const { t, content, href } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const location = useTasteStore((s) => s.location);
  const ratings = useTasteStore((s) => s.ratings);
  // Scope the picker to the user's chosen city/province (falling back to all reviews if too few dishes exist there).
  const poolReviews = useMemo(() => {
    const withLiveRating = content.reviews.map((r) => ({ ...r, rating: ratings[r.slug] ?? r.rating }));
    if (location === "all") return withLiveRating;
    const local = withLiveRating.filter((r) => r.area === location);
    return local.length >= MIN_MATCHES ? local : withLiveRating;
  }, [content.reviews, location, ratings]);
  const scopedArea = location !== "all" && poolReviews.every((r) => r.area === location);
  const questions = useMemo(() => buildQuestions(t, poolReviews, !scopedArea), [t, poolReviews, scopedArea]);

  // Picked once at mount (lazy initializer), so autoStart needs no effect and never flashes "idle".
  const [first] = useState(() => (autoStart ? pickQuestion(questions, poolReviews, [], []) : null));
  const [phase, setPhase] = useState<Phase>(first ? "ask" : "idle");
  const [question, setQuestion] = useState<Question | null>(first);
  const [asked, setAsked] = useState<string[]>(first ? [first.id] : []);
  const [answers, setAnswers] = useState<Option[]>([]);
  const [chosen, setChosen] = useState<Option | null>(null);
  const [wheel, setWheel] = useState<Review[]>([]);
  const [matches, setMatches] = useState<Review[]>([]);
  const [winner, setWinner] = useState(0);
  const [rotation, setRotation] = useState(0);

  const body = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");
  useEffect(() => {
    const el = body.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current.length = 0;
  };
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const matching = (picked: Option[]) => poolReviews.filter((r) => picked.every((o) => o.match(r)));
  const remaining = matching(answers).length;

  const nextQuestion = (picked: Option[], done: string[]) => pickQuestion(questions, poolReviews, picked, done);

  const showQuestion = (q: Question, done: string[]) => {
    setQuestion(q);
    setAsked([...done, q.id]);
    setChosen(null);
    setPhase("ask");
  };

  const start = () => {
    clearTimers();
    setAnswers([]);
    setAsked([]);
    setRotation(0);
    const q = nextQuestion([], []);
    if (q) showQuestion(q, []);
    else if (poolReviews.length > 0) spin([]);
  };

  /** Suck everything into the vortex, then spin a wheel of dishes matching `picked`. */
  const spin = (picked: Option[]) => {
    const found = matching(picked);
    if (!found.length) {
      setPhase("idle");
      return;
    }
    // Few dishes left → repeat them round the wheel (A B C A B C) so it never looks empty.
    const unique = shuffle(found).slice(0, WHEEL_MAX);
    const copies = Math.ceil(WHEEL_MIN / unique.length);
    const slices = Array.from({ length: unique.length * copies }, (_, i) => unique[i % unique.length]);
    const win = rand(slices.length);
    const slice = 360 / slices.length;
    const jitter = (Math.random() - 0.5) * slice * 0.6;

    // Warm up the winner's page so the auto-navigation after the spin is instant.
    router.prefetch(href(`/reviews/${slices[win].slug}`));

    setPhase("suck");
    later(1000, () => {
      setWheel(slices);
      setWinner(win);
      // Winner list: the wheel's pick first, then every other matching dish.
      setMatches([slices[win], ...found.filter((r) => r.slug !== slices[win].slug)]);
      setPhase("spin");
    });
    // Land the middle of the winning slice (± jitter) under the pointer at the top.
    // Starts while the wheel is still settling from its pop, so there is no dead pause.
    later(1350, () => setRotation(360 * 6 - (win + 0.5) * slice + jitter));
  };

  /** Next question if there is room for one, otherwise straight to the wheel. */
  const advance = (picked: Option[]) => {
    const q = asked.length < MAX_ROUNDS ? nextQuestion(picked, asked) : null;
    if (q) showQuestion(q, asked);
    else spin(picked);
  };

  const choose = (option: Option) => {
    if (phase !== "ask") return;
    const picked = [...answers, option];
    setChosen(option);
    setPhase("chosen");
    // The answer flies to the centre, then drops into the "picked" row.
    later(650, () => {
      setAnswers(picked);
      advance(picked);
    });
  };

  const skip = () => phase === "ask" && advance(answers);
  const spinNow = () => phase === "ask" && spin(answers);

  const close = () => {
    clearTimers();
    if (onClose) onClose();
    else setPhase("idle");
  };

  // The picker lives in the layout, so it survives navigation. Keep it while browsing its own
  // results (the auto-opened winner, or a dish from the list); anywhere else, start over.
  const ownPage = matches.some((r) => href(`/reviews/${r.slug}`) === pathname);
  const [seenPath, setSeenPath] = useState(pathname);
  if (pathname !== seenPath) {
    // Adjusting state during render (not in an effect) avoids a flash of the stale picker.
    setSeenPath(pathname);
    if (!ownPage) setPhase("idle");
  }
  useEffect(() => {
    // ...and drop pending steps, so an interrupted spin doesn't navigate later.
    if (ownPage) return;
    timers.current.forEach(clearTimeout);
    timers.current.length = 0;
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps -- only on URL change

  return (
    // Height follows the content smoothly; the card sits at the bottom of the sidebar, so it grows upward.
    // (Animating the measured height rather than `layout`, which would scale-distort the contents.)
    <motion.div
      initial={false}
      animate={{ height }}
      transition={{ type: "spring", stiffness: 220, damping: 30 }}
      className="relative overflow-hidden rounded-2xl bg-surface-container-lowest shadow-md"
    >
      <div ref={body} className="p-4">
        <div className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-primary-fixed/50 blur-3xl" />

        <div className="relative mb-2 flex items-start justify-between gap-2">
          <div>
            <h3 className="font-heading text-headline-sm leading-tight text-on-surface">{t.banner.pickerTitle}</h3>
            {phase === "idle" && <p className="mt-1 text-body-md text-on-surface-variant">{t.banner.pickerText}</p>}
          </div>
          {phase !== "idle" && (
            <button
              onClick={close}
              aria-label={t.banner.close}
              className="grid size-8 shrink-0 place-items-center rounded-full text-on-surface-variant hover:bg-surface-container"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={16} />
            </button>
          )}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {phase === "idle" && (
            <motion.button
              key="idle"
              onClick={start}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="relative mt-2 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-primary text-title-md font-semibold text-on-primary shadow-md"
            >
              <motion.span
                animate={{ rotate: [0, -18, 18, -10, 0] }}
                transition={{
                  duration: 0.9,
                  repeat: Infinity,
                  repeatDelay: 1.6,
                }}
                className="inline-flex"
              >
                <HugeiconsIcon icon={DiceFaces05Icon} size={22} />
              </motion.span>
              {t.banner.start}
            </motion.button>
          )}

          {question && (phase === "ask" || phase === "chosen" || phase === "suck") && (
            <motion.div key="ask" exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              {/* Progress: one dot per question, plus how many dishes are still in the running */}
              <div className="mb-2 flex items-center justify-between text-label-sm text-on-surface-variant">
                <span className="flex items-center gap-1.5">
                  {Array.from({ length: MAX_ROUNDS }, (_, i) => {
                    const currentStep = Math.max(0, Math.min(asked.length - 1, MAX_ROUNDS - 1));
                    return (
                      <motion.span
                        key={i}
                        animate={{
                          width: i === currentStep && phase !== "suck" ? 18 : 6,
                        }}
                        className={
                          "h-1.5 rounded-full " +
                          (i < currentStep
                            ? "bg-primary"
                            : i === currentStep
                              ? "bg-primary/60"
                              : "bg-outline-variant")
                        }
                      />
                    );
                  })}
                  <span className="ml-1">{t.banner.step(Math.min(Math.max(1, asked.length), MAX_ROUNDS), MAX_ROUNDS)}</span>
                </span>
                <motion.span
                  key={remaining}
                  initial={{ scale: 1.35 }}
                  animate={{ scale: 1 }}
                  className="font-semibold text-primary"
                >
                  {t.banner.remaining(remaining)}
                </motion.span>
              </div>

              <AnimatePresence mode="wait">
                <motion.p
                  key={question.id}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: phase === "ask" ? 1 : 0.4, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="text-center text-title-md font-semibold text-on-surface"
                >
                  {question.prompt}
                </motion.p>
              </AnimatePresence>

              {/* Answers picked so far; they get sucked into the vortex too */}
              <div className="mt-2 flex min-h-7 flex-wrap justify-center gap-1.5">
                <AnimatePresence>
                  {answers.map((a, i) => (
                    <motion.span
                      key={a.key}
                      initial={{ scale: 0, y: 40, opacity: 0 }}
                      animate={
                        phase === "suck"
                          ? {
                              scale: 0,
                              y: 90,
                              opacity: 0,
                              rotate: 180,
                              transition: {
                                duration: 0.6,
                                delay: i * 0.08,
                                ease: "easeIn",
                              },
                            }
                          : { scale: 1, y: 0, opacity: 1, rotate: 0 }
                      }
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 18,
                      }}
                      className="rounded-full bg-primary-fixed px-2.5 py-1 text-label-sm font-semibold text-on-primary-fixed"
                    >
                      {a.label}
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>

              <AnswerStage
                key={question.id}
                question={question}
                phase={phase}
                chosen={chosen}
                onChoose={choose}
                orLabel={t.banner.or}
              />

              <motion.div
                animate={{ opacity: phase === "ask" ? 1 : 0 }}
                className="mt-1 flex items-center justify-between gap-2"
              >
                <button
                  onClick={skip}
                  disabled={phase !== "ask"}
                  className="rounded-lg px-2 py-1.5 text-label-md font-semibold text-on-surface-variant hover:bg-surface-container"
                >
                  {t.banner.skip}
                </button>
                {answers.length > 0 && (
                  <motion.button
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={spinNow}
                    disabled={phase !== "ask"}
                    className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-label-md font-semibold text-on-primary shadow-sm hover:opacity-90"
                  >
                    {t.banner.spinNow}
                    <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
                  </motion.button>
                )}
              </motion.div>
            </motion.div>
          )}

          {(phase === "spin" || phase === "result") && (
            <motion.div key="wheel" exit={{ opacity: 0 }}>
              <motion.div
                layout
                className={phase === "result" ? "flex items-center gap-3" : "flex flex-col items-center"}
              >
                <motion.div
                  layout
                  transition={{ type: "spring", stiffness: 160, damping: 22 }}
                  className={phase === "result" ? "w-24 shrink-0" : "w-full max-w-60"}
                >
                  <Wheel
                    items={wheel}
                    rotation={rotation}
                    winner={winner}
                    onStop={() => {
                      later(1100, () => setPhase("result"));
                      later(1100 + RESULT_HOLD_MS, () => router.push(href(`/reviews/${wheel[winner].slug}`)));
                    }}
                  />
                </motion.div>

                {phase === "spin" && (
                  <motion.p
                    layout
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                    className="mt-3 text-label-md font-semibold tracking-wider text-on-surface-variant uppercase"
                  >
                    {t.banner.spinning}
                  </motion.p>
                )}

                {phase === "result" && wheel[winner] && (
                  <motion.div
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25 }}
                    className="min-w-0"
                  >
                    <p className="text-label-md font-semibold tracking-wider text-on-surface-variant uppercase">
                      {t.banner.result}
                    </p>
                    <p className="font-heading text-title-lg leading-tight font-bold text-primary">
                      {wheel[winner].dish}
                    </p>
                    <p className="truncate text-label-md text-on-surface-variant">{wheel[winner].spot}</p>
                  </motion.div>
                )}
              </motion.div>

              {phase === "result" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.45 }}
                  className="mt-4"
                >
                  <p className="mb-2 text-label-md text-on-surface-variant">
                    {(answers.length ? answers.map((a) => a.label).join(" · ") : t.banner.anything) +
                      " · " +
                      t.banner.matches(matches.length)}
                  </p>
                  <ul className="flex max-h-64 flex-col gap-1.5 overflow-y-auto pr-1">
                    {matches.map((r, i) => (
                      <motion.li
                        key={r.slug}
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + Math.min(i, LIST_STAGGER_MAX) * 0.07 }}
                      >
                        <Link
                          href={href(`/reviews/${r.slug}`)}
                          className={
                            "flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-surface-container " +
                            (i === 0 ? "bg-primary-fixed/60 ring-1 ring-primary/30" : "")
                          }
                        >
                          <span className="relative size-11 shrink-0 overflow-hidden rounded-lg">
                            <Image src={r.image} alt={r.dish} fill sizes="44px" className="object-cover" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-label-md font-semibold text-on-surface">{r.dish}</span>
                            <span className="block truncate text-label-sm text-on-surface-variant">
                              {r.spot} · {r.distanceKm} {t.common.km}
                            </span>
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-0.5 text-label-sm font-bold text-on-surface">
                            <HugeiconsIcon icon={StarIcon} size={12} fill="currentColor" className="text-star" />
                            {(ratings[r.slug] ?? r.rating).toFixed(1)}
                          </span>
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                  <button
                    onClick={start}
                    className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-surface-container text-title-md font-semibold text-on-surface hover:bg-surface-container-high"
                  >
                    <HugeiconsIcon icon={RefreshIcon} size={16} /> {t.banner.again}
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

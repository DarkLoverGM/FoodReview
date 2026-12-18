import type { Dictionary } from "@/app/i18n/dictionaries/en";
import { AREAS, MEAL_SLOTS, type Category, type Review } from "@/app/interface/Review";

export type Phase = "idle" | "ask" | "chosen" | "suck" | "spin" | "result";
export type Option = { key: string; label: string; match: (r: Review) => boolean };
export type Question = { id: string; prompt: string; options: Option[] };

export const WHEEL_MAX = 8; // different dishes on the wheel
export const WHEEL_MIN = 6; // fewer slices than this and the dishes repeat
export const MIN_MATCHES = 2; // an answer needs at least this many dishes to make a wheel
export const MAX_ROUNDS = 3; // questions asked before the wheel
export const SPIN_SECONDS = 4.2;
export const RESULT_HOLD_MS = 1300; // result reveal time before auto-opening the winner's review
export const LIST_STAGGER_MAX = 5; // list rows after this one animate in together
export const SLICE_FILLS = [
  "fill-primary-fixed",
  "fill-secondary-fixed",
  "fill-tertiary-fixed",
  "fill-surface-container-high",
];

export const rand = (n: number) => Math.floor(Math.random() * n);

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A random unasked question whose answers still leave enough dishes, or null when none fits. */
export function pickQuestion(questions: Question[], reviews: Review[], picked: Option[], done: string[]): Question | null {
  const left = reviews.filter((r) => picked.every((o) => o.match(r)));
  const pickedKeys = new Set(picked.map((o) => o.key));
  const fits = questions
    .filter((q) => !done.includes(q.id))
    // Avoid redundant / conflicting follow-up questions:
    // - After choosing "noodles & broth", skip "cuisine category" (already narrowed to noodles).
    // - After choosing a specific cuisine category, skip the broad "noodles vs dry" split.
    .filter((q) => !(q.id === "category" && pickedKeys.has("soup")))
    .filter((q) => !(q.id === "style" && done.includes("category")))
    .map((q) => ({
      ...q,
      // An answer must leave enough dishes for a wheel, and must actually narrow things down
      // (one that keeps every remaining dish is a no-op choice).
      options: q.options.filter((o) => {
        const n = left.filter(o.match).length;
        return n >= MIN_MATCHES && n < left.length;
      }),
    }))
    .filter((q) => q.options.length >= 2);
  if (!fits.length) return null;
  // Broad two-way splits first, so the narrow many-answer questions (meal, cuisine, area) come last
  // and the quiz lasts more rounds before running out of dishes.
  const pairs = fits.filter((q) => q.options.length === 2);
  const pool = picked.length < MAX_ROUNDS - 1 && pairs.length ? pairs : fits;
  const q = pool[rand(pool.length)];
  // Keep chronological order for meal slots; shuffle other option sets.
  return { ...q, options: q.id === "meal" ? q.options : shuffle(q.options) };
}

export function buildQuestions(t: Dictionary, reviews: Review[], includeArea = true): Question[] {
  const b = t.banner;
  const categories: Category[] = ["noodles", "street", "vegetarian", "bakery", "wine", "pizza"];
  const all: Question[] = [
    {
      id: "meal",
      prompt: b.questions.meal,
      options: MEAL_SLOTS.map((slot) => ({
        key: slot.key,
        label: b.options[slot.key],
        match: (r) => r.slots.includes(slot.key),
      })),
    },
    {
      id: "style",
      prompt: b.questions.style,
      options: [
        {
          key: "soup",
          label: b.options.soup,
          match: (r) => r.categories.includes("noodles"),
        },
        {
          key: "dry",
          label: b.options.dry,
          match: (r) => !r.categories.includes("noodles"),
        },
      ],
    },
    {
      id: "budget",
      prompt: b.questions.budget,
      options: [
        { key: "cheap", label: b.options.cheap, match: (r) => r.price <= 1 },
        { key: "treat", label: b.options.treat, match: (r) => r.price >= 2 },
      ],
    },
    {
      id: "distance",
      prompt: b.questions.distance,
      options: [
        { key: "near", label: b.options.near, match: (r) => r.distanceKm <= 2 },
        { key: "far", label: b.options.far, match: (r) => r.distanceKm > 2 },
      ],
    },
    {
      id: "rating",
      prompt: b.questions.rating,
      options: [
        { key: "topRated", label: b.options.topRated, match: (r) => r.rating >= 4.5 },
        { key: "hiddenGem", label: b.options.hiddenGem, match: (r) => r.rating < 4.5 },
      ],
    },
    {
      id: "category",
      prompt: b.questions.category,
      options: categories.map((c) => ({
        key: c,
        label: b.options[c],
        match: (r) => r.categories.includes(c),
      })),
    },
    ...(includeArea
      ? [
          {
            id: "area",
            prompt: b.questions.area,
            options: AREAS.map((a) => ({
              key: a,
              label: t.header.location.areas[a],
              match: (r: Review) => r.area === a,
            })),
          },
        ]
      : []),
  ];
  // Drop answers with too few dishes, then questions left with fewer than two answers.
  // Cap at 6 options so the ellipse stage stays readable when many provinces have dishes.
  return all
    .map((q) => ({
      ...q,
      options: q.options.filter((o) => reviews.filter(o.match).length >= MIN_MATCHES).slice(0, 6),
    }))
    .filter((q) => q.options.length >= 2);
}

/** Answer position in % of the stage: left/right for two answers, around an ellipse otherwise. */
export function optionPosition(i: number, n: number) {
  if (n === 2) return { x: i === 0 ? 24 : 76, y: 50 };
  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
  return { x: 50 + 34 * Math.cos(angle), y: 50 + 38 * Math.sin(angle) };
}

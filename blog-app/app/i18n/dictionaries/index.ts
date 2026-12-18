import type { Locale } from "../config";
import { en, type Dictionary } from "./en";
import { vi } from "./vi";

export type { Dictionary };

// Both dictionaries are small, so they're imported statically and usable on server and client alike.
const dictionaries: Record<Locale, Dictionary> = { en, vi };

export const getDictionary = (lang: Locale): Dictionary => dictionaries[lang];

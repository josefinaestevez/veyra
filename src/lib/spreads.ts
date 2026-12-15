import type { SpreadPosition } from "@/types";
import type { Translations } from "@/lib/translations";

/**
 * The kinds of reading a reader can choose. Each one sets how many cards are
 * drawn and from which deck, so there is no separate deck switch.
 */
export const READING_TYPES = ["daily", "reflection", "big-picture", "deeper"] as const;
export type ReadingType = (typeof READING_TYPES)[number];

/** The query parameter that opens the reading page on a reading type: `/reading?type=daily` (lesson "Try it" links). */
export const READING_TYPE_PARAM = "type";

/**
 * The reading type a URL's query asks for, or null. A daily card is drawn
 * straight away; the other types open on their question step.
 */
export function readingTypeFromSearch(search: string): ReadingType | null {
  const value = new URLSearchParams(search).get(READING_TYPE_PARAM);
  return (READING_TYPES as readonly string[]).includes(value ?? "") ? (value as ReadingType) : null;
}

/** `href` without the reading type parameter, so starting a new reading opens the menu. */
export function withoutReadingTypeParam(href: string): string {
  const url = new URL(href, "http://localhost");
  url.searchParams.delete(READING_TYPE_PARAM);
  return `${url.pathname}${url.search}${url.hash}`;
}

/** Readings from before reading types existed were 3 cards, so a request without a type is a reflection. */
export const DEFAULT_READING_TYPE: ReadingType = "reflection";

export interface Spread {
  /** "full": all 78 cards. "major": the 22 Major Arcana only. */
  deck: "full" | "major";
  /** One position per card, in spread order. Its length is the number of cards. */
  positions: readonly SpreadPosition[];
  /** The reader may add a question. A daily card is drawn straight away, without one. */
  asksQuestion: boolean;
}

const THREE_CARDS = ["past", "present", "future"] as const satisfies readonly SpreadPosition[];

/** The Horseshoe, read left to right along the curve. */
const HORSESHOE = [
  "past",
  "present",
  "hidden",
  "obstacle",
  "others",
  "advice",
  "direction",
] as const satisfies readonly SpreadPosition[];

export const SPREADS: Record<ReadingType, Spread> = {
  daily: { deck: "full", positions: ["today"], asksQuestion: false },
  reflection: { deck: "full", positions: THREE_CARDS, asksQuestion: true },
  "big-picture": { deck: "major", positions: THREE_CARDS, asksQuestion: true },
  deeper: { deck: "full", positions: HORSESHOE, asksQuestion: true },
};

/**
 * The positions of a saved spread with `count` cards. Saving doesn't need the
 * reading type: a 1-card spread is a daily card, a 3-card one past, present
 * and future, a 7-card one the Horseshoe. Null for any other size.
 */
export function positionsForCount(count: number): readonly SpreadPosition[] | null {
  if (count === 1) return SPREADS.daily.positions;
  if (count === 3) return THREE_CARDS;
  if (count === 7) return HORSESHOE;
  return null;
}

/**
 * The reading type of a saved spread with `count` cards, when only one type
 * has that many: the journal doesn't keep the type, and a 3-card spread can be
 * a Reflection or a Big picture. Null otherwise.
 */
export function readingTypeForCount(count: number): ReadingType | null {
  const types = READING_TYPES.filter((type) => SPREADS[type].positions.length === count);
  return types.length === 1 ? types[0] : null;
}

/** The sizes a reading can have, smallest first. */
export const SPREAD_SIZES = [...new Set(READING_TYPES.map((type) => SPREADS[type].positions.length))].sort(
  (a, b) => a - b
);

/** Grid classes for a spread of `count` cards: one column on small screens, one per card from md up. */
export function spreadGridClass(count: number): string {
  if (count === 1) return "grid gap-8 grid-cols-1 max-w-sm mx-auto w-full";
  if (count === 2) return "grid gap-8 grid-cols-1 md:grid-cols-2 max-w-3xl mx-auto w-full";
  if (count > 3) return "grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 w-full";
  return "grid gap-8 grid-cols-1 md:grid-cols-3 w-full";
}

/**
 * The label shown above a card: Gemini's, unless it is missing or was filled
 * with the position's key (lib/schemas), which is shown in the reader's language.
 */
export function positionLabel(
  label: string | undefined,
  position: string,
  positions: Translations["positions"]
): string {
  const translated = (positions as Record<string, string>)[position];
  if (!label || label === position) return translated ?? position;
  return label;
}

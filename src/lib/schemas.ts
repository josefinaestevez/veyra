import { z } from "@/lib/zod";
import { spreadFromIds } from "@/lib/cards";
import { DEFAULT_READING_TYPE, READING_TYPES, SPREADS, SPREAD_SIZES } from "@/lib/spreads";
import { DrawnCard, FeedbackRequest, ReadingResponse } from "@/types";

export const MAX_INPUT_LENGTH = 500;

const language = z.enum(["en", "es"]).catch("en");

// Cleaned before trimming, so the spaces next to a removed character go too.
const intention = z
  .string()
  .transform((value) => savableText(value).trim())
  .pipe(z.string().max(MAX_INPUT_LENGTH))
  .nullish()
  .transform((value) => value || null);

/**
 * Every reading is a full spread of one of the sizes in lib/spreads: one card
 * per position.
 */
const spread = z
  .array(z.string())
  .refine((ids) => SPREAD_SIZES.includes(ids.length), "Not a spread size")
  .refine((ids) => new Set(ids).size === ids.length, "Duplicate card ids")
  .transform((ids, ctx) => {
    const cards = spreadFromIds(ids);
    if (!cards) {
      ctx.addIssue({ code: "custom", message: "Unknown card id" });
      return z.NEVER;
    }
    return cards;
  });

// Pages loaded before reading types existed send no type, and always 3 cards.
const readingType = z.enum(READING_TYPES).default(DEFAULT_READING_TYPE);

/** The issue, if any, with `cards` as a spread of the given type: its size, and its deck. */
function spreadIssue(cards: DrawnCard[], type: (typeof READING_TYPES)[number]): string | null {
  const { positions, deck } = SPREADS[type];
  if (cards.length !== positions.length) return "Wrong number of cards for the reading type";
  if (deck === "major" && cards.some(({ card }) => card.suit)) return "Card not in the reading type's deck";
  return null;
}

export const readingRequestSchema = z
  .object({
    readingType,
    cardIds: spread,
    language,
    intention,
  })
  .superRefine(({ cardIds, readingType }, ctx) => {
    const issue = spreadIssue(cardIds, readingType);
    if (issue) ctx.addIssue({ code: "custom", path: ["cardIds"], message: issue });
  });

// Model output is shaped leniently: overlong text is truncated, overlong
// lists are trimmed and missing lists default to empty, so a slightly-off
// response still renders instead of failing the whole reading.
//
// The limits are well above what the prompt asks for (a sentence, a
// paragraph, three items), and they bound a saved reading: at most 15,500
// UTF-16 code units for 3 cards, and 17,300 for 7 (with LONG_LIMIT_MANY_CARDS),
// plus 2,000 for `together`, at most 3 bytes each once `savableText` has run,
// so about 53 KB and 58 KB.
// The database rejects readings over 64 KB (#164), so keep both sums under
// that if a limit grows (schemas.test.ts checks them).
export const READING_TEXT_LIMITS = {
  title: 200,
  summary: 1000,
  label: 100,
  short: 500,
  long: 3000,
  item: 300,
  closing: 500,
  together: 2000,
} as const;
export const MAX_LIST_LENGTH = 5;
/** One label per card: as many as the largest spread has cards. */
export const MAX_LABELS = Math.max(...SPREAD_SIZES);

/**
 * The `long` limit for spreads of more than 3 cards, so a 7-card reading stays
 * under the 64 KB as well: about 17,300 code units, so about 52 KB.
 */
export const LONG_LIMIT_MANY_CARDS = 1200;

// Lone surrogates (Postgres rejects them in JSON) and control characters other
// than tab and line breaks (it rejects NUL; JSON would write the rest as 6-byte
// \uXXXX escapes, past the 3 bytes a code unit takes otherwise).
// Pairs are matched first and kept; no lookbehind, which Safari before 16.4 lacks.
const UNSAVABLE = /[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]|[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** `value` without characters the database can't store or would store large. */
export function savableText(value: string): string {
  return value.replace(UNSAVABLE, (match) => (match.length === 2 ? match : ""));
}

/** Cuts `value` to `max` UTF-16 code units without splitting a character, after `savableText`. */
export function truncateText(value: string, max: number): string {
  let cut = savableText(value).slice(0, max);
  if (/[\uD800-\uDBFF]$/.test(cut)) cut = cut.slice(0, -1);
  return cut;
}

/**
 * Like `truncateText`, but a text that is too long ends at its last full
 * sentence that fits, or else its last word, with an ellipsis, not mid-word.
 */
export function truncateAtSentence(value: string, max: number): string {
  const clean = savableText(value);
  if (clean.length <= max) return clean;
  const cut = truncateText(clean, max - 1);
  const sentenceEnd = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  if (sentenceEnd > max / 2) return cut.slice(0, sentenceEnd + 1);
  const wordEnd = cut.lastIndexOf(" ");
  return `${(wordEnd > 0 ? cut.slice(0, wordEnd) : cut).trimEnd()}…`;
}

const text = (max: number) => z.string().transform((value) => truncateText(value, max));
const textList = (max: number, length = MAX_LIST_LENGTH) =>
  z
    .array(text(max))
    .default([])
    .transform((list) => list.slice(0, length));

const limits = READING_TEXT_LIMITS;
const readingShape = z.object({
  title: text(limits.title),
  summary: text(limits.summary),
  position_labels: textList(limits.label, MAX_LABELS),
  interpretations: z.array(z.object({ short: text(limits.short), long: text(limits.long) })),
  reflection_questions: textList(limits.item),
  actions: textList(limits.item),
  closing: text(limits.closing),
  // Optional extra: a missing, null or malformed value must never sink the reading.
  together: z
    .string()
    .nullish()
    .catch(null)
    .transform((value) => value ?? ""),
});

/**
 * Fits per-card fields to the spread, filling missing labels with the spread
 * position; fails only if cards are missing an interpretation.
 */
function fitToSpread(reading: ReadingResponse, cards: DrawnCard[], ctx: z.RefinementCtx): ReadingResponse {
  if (reading.interpretations.length < cards.length) {
    ctx.addIssue({ code: "custom", message: "Missing card interpretations" });
    return z.NEVER;
  }
  const longLimit = cards.length > 3 ? LONG_LIMIT_MANY_CARDS : READING_TEXT_LIMITS.long;
  return {
    ...reading,
    position_labels: cards.map(({ position }, i) => reading.position_labels[i] || position),
    // A single card has nothing to bring together.
    together: cards.length > 1 ? truncateAtSentence(reading.together ?? "", READING_TEXT_LIMITS.together) : "",
    interpretations: reading.interpretations
      .slice(0, cards.length)
      .map(({ short, long }) => ({ short, long: truncateAtSentence(long, longLimit) })),
  };
}

/** The model's reading for `cards`, with one label and one interpretation per card. */
export function readingResponseSchema(cards: DrawnCard[]): z.ZodType<ReadingResponse> {
  return readingShape.transform((reading, ctx) => fitToSpread(reading, cards, ctx));
}

export const saveReadingRequestSchema = z
  .object({
    cardIds: spread,
    intention,
    reading: readingShape,
  })
  .transform(({ reading, ...rest }, ctx) => ({
    ...rest,
    reading: fitToSpread(reading, rest.cardIds, ctx),
  }));

export const feedbackRequestSchema: z.ZodType<FeedbackRequest> = z.object({
  type: z.enum(["bug", "idea", "general"]),
  message: z.string().trim().min(3).max(5000),
  // No format check: the browser's type="email" already validates, and
  // z.email() rejects addresses it accepts (me@localhost, josé@example.com).
  // CR/LF are stripped because the value ends up in email headers and body.
  email: z
    .string()
    .max(254)
    .transform((value) => value.replace(/[\r\n]+/g, " ").trim() || undefined)
    .optional(),
});

/** Parses a JSON request body; malformed JSON is reported as a failed parse. */
export async function parseBody<T extends z.ZodType>(request: Request, schema: T) {
  const body: unknown = await request.json().catch(() => undefined);
  return schema.safeParse(body);
}

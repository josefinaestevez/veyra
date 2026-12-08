import { z } from "@/lib/zod";
import { SPREAD_POSITIONS } from "@/constants/majorArcana";
import { spreadFromIds } from "@/lib/cards";
import { FeedbackRequest, ReadingResponse } from "@/types";

export const MAX_INPUT_LENGTH = 500;

const language = z.enum(["en", "es"]).catch("en");

const intention = z
  .string()
  .trim()
  .max(MAX_INPUT_LENGTH)
  .nullish()
  .transform((value) => value || null);

/** Every reading is a full spread: one card per position (past, present, future). */
const SPREAD_SIZE = SPREAD_POSITIONS.length;

const spread = z
  .array(z.string())
  .length(SPREAD_SIZE)
  .refine((ids) => new Set(ids).size === ids.length, "Duplicate card ids")
  .transform((ids, ctx) => {
    const cards = spreadFromIds(ids);
    if (!cards) {
      ctx.addIssue({ code: "custom", message: "Unknown card id" });
      return z.NEVER;
    }
    return cards;
  });

export const readingRequestSchema = z.object({
  cardIds: spread,
  language,
  intention,
});

// Model output is shaped leniently: overlong text is truncated, overlong
// lists are trimmed and missing lists default to empty, so a slightly-off
// response still renders instead of failing the whole reading.
const MAX_TEXT_LENGTH = 4000;
const MAX_LIST_LENGTH = 10;
const text = z.string().transform((value) => value.slice(0, MAX_TEXT_LENGTH));
const textList = z
  .array(text)
  .default([])
  .transform((list) => list.slice(0, MAX_LIST_LENGTH));

const readingShape = z.object({
  title: text,
  summary: text,
  position_labels: textList,
  interpretations: z.array(z.object({ short: text, long: text })),
  reflection_questions: textList,
  actions: textList,
  closing: text,
});

/**
 * Fits per-card fields to the spread, filling missing labels with the spread
 * position; fails only if cards are missing an interpretation.
 */
function fitToSpread(reading: ReadingResponse, ctx: z.RefinementCtx): ReadingResponse {
  if (reading.interpretations.length < SPREAD_SIZE) {
    ctx.addIssue({ code: "custom", message: "Missing card interpretations" });
    return z.NEVER;
  }
  return {
    ...reading,
    position_labels: SPREAD_POSITIONS.map((position, i) => reading.position_labels[i] || position),
    interpretations: reading.interpretations.slice(0, SPREAD_SIZE),
  };
}

export const readingResponseSchema: z.ZodType<ReadingResponse> = readingShape.transform(fitToSpread);

export const saveReadingRequestSchema = z
  .object({
    cardIds: spread,
    intention,
    reading: readingShape,
  })
  .transform(({ reading, ...rest }, ctx) => ({
    ...rest,
    reading: fitToSpread(reading, ctx),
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

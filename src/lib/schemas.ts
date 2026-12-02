import { z } from "zod";
import { SPREAD_POSITIONS } from "@/constants/majorArcana";
import { spreadFromIds } from "@/lib/cards";
import { FeedbackRequest, ReadingResponse, SuggestQuestionsResponse } from "@/types";

export const MAX_INPUT_LENGTH = 500;

const language = z.enum(["en", "es"]).catch("en");

const intention = z
  .string()
  .trim()
  .max(MAX_INPUT_LENGTH)
  .nullish()
  .transform((value) => value || null);

const spread = z
  .array(z.string())
  .min(1)
  .max(SPREAD_POSITIONS.length)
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
 * Fits per-card fields to the spread size, filling missing labels with the
 * spread position; fails only if cards are missing an interpretation.
 */
function fitToSpread(reading: ReadingResponse, cardCount: number, ctx: z.RefinementCtx): ReadingResponse {
  if (reading.interpretations.length < cardCount) {
    ctx.addIssue({ code: "custom", message: "Missing card interpretations" });
    return z.NEVER;
  }
  return {
    ...reading,
    position_labels: SPREAD_POSITIONS.slice(0, cardCount).map(
      (position, i) => reading.position_labels[i] || position,
    ),
    interpretations: reading.interpretations.slice(0, cardCount),
  };
}

export function readingResponseSchema(cardCount: number): z.ZodType<ReadingResponse> {
  return readingShape.transform((reading, ctx) => fitToSpread(reading, cardCount, ctx));
}

export const saveReadingRequestSchema = z
  .object({
    cardIds: spread,
    intention,
    reading: readingShape,
  })
  .transform(({ reading, ...rest }, ctx) => ({
    ...rest,
    reading: fitToSpread(reading, rest.cardIds.length, ctx),
  }));

export const suggestQuestionsRequestSchema = z.object({
  context: z.string().trim().min(1).max(MAX_INPUT_LENGTH),
  language,
});

export const suggestQuestionsResponseSchema: z.ZodType<SuggestQuestionsResponse> = z.object({
  questions: z.array(text).min(1).max(5),
});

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

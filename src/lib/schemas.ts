import { z } from "zod";
import { SPREAD_POSITIONS } from "@/constants/majorArcana";
import { spreadFromIds } from "@/lib/cards";
import { ReadingResponse } from "@/types";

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

const text = z.string().max(4000);
const textList = z.array(text).max(SPREAD_POSITIONS.length + 2);

export const readingResponseSchema: z.ZodType<ReadingResponse> = z.object({
  title: text,
  summary: text,
  position_labels: textList,
  interpretations: z.array(z.object({ short: text, long: text })).max(SPREAD_POSITIONS.length),
  reflection_questions: textList,
  actions: textList,
  closing: text,
});

export const saveReadingRequestSchema = z.object({
  cardIds: spread,
  intention,
  reading: readingResponseSchema,
});

/** Parses a JSON request body; malformed JSON is reported as a failed parse. */
export async function parseBody<T extends z.ZodType>(request: Request, schema: T) {
  const body: unknown = await request.json().catch(() => undefined);
  return schema.safeParse(body);
}

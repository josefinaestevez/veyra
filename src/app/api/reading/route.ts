import { NextResponse } from "next/server";
import { generateJson, quotaErrorResponse } from "@/lib/gemini";
import { parseBody, readingRequestSchema, readingResponseSchema } from "@/lib/schemas";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/reading-prompt";
import { createIpLimit } from "@/lib/shared-limit";

// A request can make two model calls (one retry), so 3 a minute normally leaves
// part of the app-wide cap of 8 (lib/gemini) for other readers.
const ipLimit = createIpLimit("reading", [
  { windowMs: 60_000, limit: 3 },
  { windowMs: 24 * 60 * 60_000, limit: 20 },
]);

/**
 * Seconds the platform lets this route run. Gemini gets at most
 * GEMINI_DEADLINE_MS (18 s) across attempts (lib/gemini), so 30 s lets the
 * route answer with its own error instead of being cut off by a shorter
 * platform default.
 */
export const maxDuration = 30;

export async function POST(request: Request): Promise<NextResponse> {
  const limited = await ipLimit(request);
  if (limited) return limited;

  const parsed = await parseBody(request, readingRequestSchema);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { readingType, cardIds: cards, language, intention } = parsed.data;

  try {
    const reading = await generateJson({
      prompt: buildUserPrompt({ readingType, cards, language, intention }),
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.9,
      schema: readingResponseSchema(cards),
    });
    return NextResponse.json(reading);
  } catch (err) {
    const busy = quotaErrorResponse(err);
    if (busy) {
      console.warn("Reading generation hit the Gemini quota or an overloaded model");
      return busy;
    }
    console.error("Reading generation failed:", err);
    return NextResponse.json({ error: "Could not generate a reading" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { generateJson, quotaErrorResponse } from "@/lib/gemini";
import {
  parseBody,
  suggestQuestionsRequestSchema,
  suggestQuestionsResponseSchema,
} from "@/lib/schemas";
import { createRateLimiter, rateLimit } from "@/lib/rate-limit";

const limiter = createRateLimiter({ windowMs: 60_000 });

/**
 * Seconds the platform lets this route run. Gemini gets at most
 * GEMINI_DEADLINE_MS (18 s) across attempts (lib/gemini), so 30 s lets the
 * route answer with its own error instead of being cut off by a shorter
 * platform default.
 */
export const maxDuration = 30;

const SYSTEM_PROMPT = `You are a thoughtful guide helping someone prepare for a tarot self-reflection reading.

The user has shared a brief context about what they are experiencing. Your task is to suggest exactly 3 focused, introspective questions they could bring to their reading.

Rules:
- Each question must be directly relevant to the user's context
- Questions should invite honest self-reflection, not yes/no answers
- Keep each question under 15 words
- Avoid vague spiritual language — be specific and grounded
- Do not predict the future or make deterministic statements
- Return valid JSON only: { "questions": [string, string, string] }`;

export async function POST(request: Request): Promise<NextResponse> {
  const limited = rateLimit(request, limiter, 10);
  if (limited) return limited;

  const parsed = await parseBody(request, suggestQuestionsRequestSchema);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { context, language } = parsed.data;

  const langInstruction =
    language === "es"
      ? "IMPORTANT: Respond entirely in Spanish from Spain (español de España). All questions must be in Spanish. If a question addresses the user, use tú (never vos or usted).\n\n"
      : "";

  try {
    const data = await generateJson({
      prompt: `${langInstruction}The user's context: ${JSON.stringify(context)}\n\nSuggest 3 focused reflection questions for their tarot reading.`,
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.7,
      schema: suggestQuestionsResponseSchema,
    });
    return NextResponse.json(data);
  } catch (err) {
    const busy = quotaErrorResponse(err);
    if (busy) {
      console.warn("Question suggestion hit the Gemini quota or an overloaded model");
      return busy;
    }
    console.error("Question suggestion failed:", err);
    return NextResponse.json({ error: "Could not suggest questions" }, { status: 500 });
  }
}

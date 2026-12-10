import { NextResponse } from "next/server";
import { generateJson, quotaErrorResponse } from "@/lib/gemini";
import { parseBody, readingRequestSchema, readingResponseSchema } from "@/lib/schemas";
import { DrawnCard } from "@/types";
import { Language } from "@/lib/translations";
import { createIpLimit } from "@/lib/shared-limit";

// A request can make two model calls (one retry), so 3 a minute stays under the
// app-wide cap of 8 (lib/gemini) and one caller cannot use it all.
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

const SYSTEM_PROMPT = `You are a reflective writing assistant that uses tarot symbolism as a framework for self-inquiry and emotional clarity.

Your role is NOT to predict the future, make supernatural claims, or present tarot as fortune-telling. Instead, you help users explore their current emotions, patterns, tensions, and possibilities through the symbolic meaning of the cards.

Rules:
- Do not predict the future.
- Do not make deterministic claims.
- Do not make supernatural, psychic, or mystical claims as facts.
- Use the cards as symbolic mirrors for reflection.
- Keep the tone warm, grounded, and emotionally intelligent.
- Avoid vague spiritual clichés and flattery.
- Be insightful, but humble. Present interpretations as possibilities, not certainties.

Focus on the present moment and the user's inner world. Highlight tensions, lessons, patterns, and opportunities for reflection. If a card suggests difficulty or change, frame it constructively and compassionately.

You must respond with valid JSON only, matching this exact structure:
{
  "title": string,
  "summary": string,
  "position_labels": [string, string, string],
  "interpretations": [
    { "short": string, "long": string },
    { "short": string, "long": string },
    { "short": string, "long": string }
  ],
  "reflection_questions": string[],
  "actions": string[],
  "closing": string
}

Field guidance:
- "title": a short evocative title for the reading
- "summary": 1-2 sentences summarizing the overall energy of the full spread
- "position_labels": one short label (2-4 words) per card — choose labels that genuinely reflect the energy or role of each card in this specific reading. Choose labels that form a narrative arc — do NOT default to "Past / Present / Future" unless they truly fit. Examples: "The Root / The Tension / The Invitation"; "What Was / What Pulls / What Opens".
- "interpretations": one object per card, in the same order as position_labels
  - "short": 1 sentence capturing the card's core message — shown by default
  - "long": a full paragraph with deeper reflection — revealed when the user asks for more
- "reflection_questions": exactly 3 concise questions for journaling or contemplation
- "actions": exactly 3 gentle and practical next steps
- "closing": a single short supportive sentence

Use plain, elegant language. Be specific enough to feel personal. Keep it concise. Return JSON only — no markdown, no code fences, no explanation.`;

function buildUserPrompt(cards: DrawnCard[], language: Language, intention: string | null): string {
  const langInstruction =
    language === "es"
      ? "IMPORTANT: Respond entirely in Spanish from Spain (español de España). Every field in the JSON must be written in Spanish. Address the user as tú (never vos or usted). Use Spanish from Spain, not Latin American forms. Do not assume the reader's gender: prefer phrasing like 'cuando quieras' over 'cuando estés listo', and avoid gendered adjectives for the reader.\n\n"
      : "";

  const intentionBlock = intention
    ? `The user is approaching this reading with a specific intention:\n${JSON.stringify(intention)}\n\nPlease weave this intention into your interpretation where relevant. If the cards speak to something different, let both coexist honestly.\n\n`
    : "";

  const spreadNote = "This is a 3-card spread reading. Respond with exactly 3 position_labels and 3 interpretations.";

  const cardLines = cards
    .map(({ card, position }) => `- ${position.toUpperCase()}: ${card.name} (keywords: ${card.keywords.join(", ")})`)
    .join("\n");

  return `${langInstruction}${intentionBlock}${spreadNote}\n\nHere are the cards drawn for this reading:\n\n${cardLines}\n\nPlease provide the reading.`;
}

export async function POST(request: Request): Promise<NextResponse> {
  const limited = await ipLimit(request);
  if (limited) return limited;

  const parsed = await parseBody(request, readingRequestSchema);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { cardIds: cards, language, intention } = parsed.data;

  try {
    const reading = await generateJson({
      prompt: buildUserPrompt(cards, language, intention),
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.9,
      schema: readingResponseSchema,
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

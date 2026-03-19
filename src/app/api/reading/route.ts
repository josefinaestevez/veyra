import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { ReadingRequest, ReadingResponse } from "@/types";
import { Language } from "@/lib/translations";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const SYSTEM_PROMPT = `You are a reflective writing assistant that uses tarot symbolism as a framework for self-inquiry and emotional clarity.

Your role is NOT to predict the future, make supernatural claims, or present tarot as fortune-telling. Instead, you help users explore their current emotions, patterns, tensions, and possibilities through the symbolic meaning of the cards.

Rules:
- Do not predict the future.
- Do not make deterministic claims.
- Do not make supernatural, psychic, or mystical claims as facts.
- Use the cards as symbolic mirrors for reflection.
- Keep the tone warm, grounded, and emotionally intelligent.
- Avoid vague spiritual clichés.
- Be insightful, but humble.
- Present interpretations as possibilities, not certainties.

Focus on the present moment and the user's inner world. Highlight tensions, lessons, patterns, and opportunities for reflection. If a card suggests difficulty or change, frame it constructively and compassionately.

You must respond with valid JSON only, matching this exact structure:
{
  "title": string,
  "summary": string,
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
- "interpretations": exactly 3 objects, one per card in spread order (past, present, future)
  - "short": 1 sentence capturing the card's core message — shown by default
  - "long": a full paragraph with deeper reflection — revealed when the user asks for more
- "reflection_questions": exactly 3 concise questions for journaling or contemplation
- "actions": exactly 3 gentle and practical next steps
- "closing": a single short supportive sentence

Use plain, elegant language. Be specific enough to feel personal. Keep it concise. Return JSON only — no markdown, no code fences, no explanation.`;

function buildUserPrompt(
  cards: ReadingRequest["cards"],
  language: Language,
  intention: string | null
): string {
  const langInstruction =
    language === "es"
      ? "IMPORTANT: Respond entirely in Spanish (español). Every field in the JSON must be written in Spanish.\n\n"
      : "";

  const intentionBlock =
    intention
      ? `The user is approaching this reading with a specific intention:\n"${intention}"\n\nPlease weave this intention into your interpretation where relevant. If the cards speak to something different, let both coexist honestly.\n\n`
      : "";

  const cardLines = cards
    .map(
      ({ card, position }) =>
        `- ${position.toUpperCase()}: ${card.name} (keywords: ${card.keywords.join(", ")})`
    )
    .join("\n");

  return `${langInstruction}${intentionBlock}Here are the three cards drawn for this reading:\n\n${cardLines}\n\nPlease provide the reading.`;
}

export async function POST(request: Request): Promise<NextResponse> {
  // Validate request body
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = body as Partial<ReadingRequest>;
  if (!Array.isArray(parsed.cards) || parsed.cards.length !== 3) {
    return NextResponse.json(
      { error: "Request must include exactly 3 drawn cards" },
      { status: 400 }
    );
  }

  const language: Language = parsed.language === "es" ? "es" : "en";
  const intention: string | null =
    typeof parsed.intention === "string" && parsed.intention.trim().length > 0
      ? parsed.intention.trim()
      : null;

  // Call Gemini
  try {
    const result = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: buildUserPrompt(parsed.cards, language, intention),
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        temperature: 0.9,
      },
    });

    const raw = result.text ?? "";
    // Strip markdown code fences and trailing commas (common LLM output quirks)
    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .replace(/,(\s*[}\]])/g, "$1")
      .trim();
    const reading = JSON.parse(cleaned) as ReadingResponse;

    return NextResponse.json(reading);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Gemini error:", message);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}

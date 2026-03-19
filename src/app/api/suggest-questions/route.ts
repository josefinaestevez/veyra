import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { Language } from "@/lib/translations";
import { SuggestQuestionsRequest, SuggestQuestionsResponse } from "@/types";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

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
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = body as Partial<SuggestQuestionsRequest>;
  if (typeof parsed.context !== "string" || parsed.context.trim().length === 0) {
    return NextResponse.json({ error: "context is required" }, { status: 400 });
  }

  const language: Language = parsed.language === "es" ? "es" : "en";
  const langInstruction =
    language === "es"
      ? "IMPORTANT: Respond entirely in Spanish. All questions must be in Spanish.\n\n"
      : "";

  try {
    const result = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${langInstruction}The user's context: "${parsed.context.trim()}"\n\nSuggest 3 focused reflection questions for their tarot reading.`,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const raw = result.text ?? "";
    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .replace(/,(\s*[}\]])/g, "$1")
      .trim();

    const data = JSON.parse(cleaned) as SuggestQuestionsResponse;
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Suggest questions error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

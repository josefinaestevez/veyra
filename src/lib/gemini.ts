import { GoogleGenAI } from "@google/genai";

const MODEL = "gemini-2.5-flash";

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

/** Strips code fences and trailing commas, which models sometimes emit despite JSON mode. */
export function parseModelJson(raw: string): unknown {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .replace(/,(\s*[}\]])/g, "$1");
  return JSON.parse(cleaned);
}

export async function generateJson(options: {
  prompt: string;
  systemInstruction: string;
  temperature: number;
}): Promise<unknown> {
  const result = await getClient().models.generateContent({
    model: MODEL,
    contents: options.prompt,
    config: {
      systemInstruction: options.systemInstruction,
      responseMimeType: "application/json",
      temperature: options.temperature,
    },
  });
  return parseModelJson(result.text ?? "");
}

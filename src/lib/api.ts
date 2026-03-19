import { DrawnCard, ReadingRequest, ReadingResponse } from "@/types";
import { Language } from "@/lib/translations";

export async function fetchReading(
  cards: DrawnCard[],
  language: Language
): Promise<ReadingResponse> {
  const body: ReadingRequest = { cards, language };

  const response = await fetch("/api/reading", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const message = await response.text().catch(() => "Unknown error");
    throw new Error(`Reading request failed (${response.status}): ${message}`);
  }

  return response.json() as Promise<ReadingResponse>;
}

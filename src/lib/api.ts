import { DrawnCard, ReadingRequest, ReadingResponse, SuggestQuestionsRequest, SuggestQuestionsResponse } from "@/types";
import { Language } from "@/lib/translations";

export async function fetchReading(
  cards: DrawnCard[],
  language: Language,
  intention: string | null
): Promise<ReadingResponse> {
  const body: ReadingRequest = {
    cardIds: cards.map(({ card }) => card.id),
    language,
    intention,
  };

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

export async function fetchSuggestions(
  context: string,
  language: Language
): Promise<string[]> {
  const body: SuggestQuestionsRequest = { context, language };

  const response = await fetch("/api/suggest-questions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const message = await response.text().catch(() => "Unknown error");
    throw new Error(`Suggestion request failed (${response.status}): ${message}`);
  }

  const data = (await response.json()) as SuggestQuestionsResponse;
  return data.questions;
}

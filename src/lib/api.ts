import { DrawnCard, ReadingRequest, ReadingResponse } from "@/types";

/**
 * Sends a POST request to /api/reading with the drawn cards.
 * This is the single location where the API endpoint is defined.
 * When LLM integration is added, only /api/reading/route.ts changes — this wrapper stays the same.
 */
export async function fetchReading(cards: DrawnCard[]): Promise<ReadingResponse> {
  const body: ReadingRequest = { cards };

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

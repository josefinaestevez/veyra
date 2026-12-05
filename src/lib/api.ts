import { DrawnCard, ReadingRequest, ReadingResponse, SuggestQuestionsRequest, SuggestQuestionsResponse } from "@/types";
import { Language } from "@/lib/translations";

/** Error code the Gemini routes send (with a 503) when the model is out of quota. */
export const BUSY_ERROR = "busy";

/** The service is temporarily out of model quota; the user should retry later. */
export class BusyError extends Error {
  constructor() {
    super(BUSY_ERROR);
    this.name = "BusyError";
  }
}

/** Error code for a request that got no answer within the client timeout. */
export const TIMEOUT_ERROR = "timeout";

/** The request was aborted because the server did not answer in time. */
export class TimeoutError extends Error {
  constructor() {
    super(TIMEOUT_ERROR);
    this.name = "TimeoutError";
  }
}

async function requestError(response: Response, label: string): Promise<Error> {
  const message = await response.text().catch(() => "Unknown error");
  if (response.status === 503) {
    try {
      if ((JSON.parse(message) as { error?: unknown }).error === BUSY_ERROR) return new BusyError();
    } catch {
      // Not our JSON error body; fall through to the generic error.
    }
  }
  return new Error(`${label} request failed (${response.status}): ${message}`);
}

export async function fetchReading(
  cards: DrawnCard[],
  language: Language,
  intention: string | null,
  signal?: AbortSignal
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
    signal,
  });

  if (!response.ok) throw await requestError(response, "Reading");

  return response.json() as Promise<ReadingResponse>;
}

export async function fetchSuggestions(
  context: string,
  language: Language,
  signal?: AbortSignal
): Promise<string[]> {
  const body: SuggestQuestionsRequest = { context, language };

  const response = await fetch("/api/suggest-questions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) throw await requestError(response, "Suggestion");

  const data = (await response.json()) as SuggestQuestionsResponse;
  return data.questions;
}

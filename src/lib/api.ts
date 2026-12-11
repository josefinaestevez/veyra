import { DrawnCard, ReadingRequest, ReadingResponse } from "@/types";
import { Language } from "@/lib/translations";
import type { ReadingType } from "@/lib/spreads";

/** Error code the Gemini routes send (with a 503) when the model is out of quota. */
export const BUSY_ERROR = "busy";

/** The service is temporarily out of model quota; the user should retry later. */
export class BusyError extends Error {
  constructor() {
    super(BUSY_ERROR);
    this.name = "BusyError";
  }
}

/** Error the app's per-IP limits send with a 429 (lib/shared-limit). */
export const LIMIT_ERROR = "Too many requests";

/** This caller is over the per-IP reading limit, for a minute or for the day. */
export class LimitError extends Error {
  constructor() {
    super("limit");
    this.name = "LimitError";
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
  // Matched on the body too: not every 429 or 503 on the way is the app's own.
  try {
    const { error } = JSON.parse(message) as { error?: unknown };
    if (response.status === 429 && error === LIMIT_ERROR) return new LimitError();
    if (response.status === 503 && error === BUSY_ERROR) return new BusyError();
  } catch {
    // Not our JSON error body; fall through to the generic error.
  }
  return new Error(`${label} request failed (${response.status}): ${message}`);
}

export async function fetchReading(
  readingType: ReadingType,
  cards: DrawnCard[],
  language: Language,
  intention: string | null,
  signal?: AbortSignal
): Promise<ReadingResponse> {
  const body: ReadingRequest = {
    readingType,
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

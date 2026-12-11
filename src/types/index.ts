// ─── Card Data ────────────────────────────────────────────────────────────────

export type Suit = "wands" | "cups" | "swords" | "pentacles";

export interface Card {
  id: string; // kebab-case, matches image filename
  number: number; // 0–21 for Major Arcana; 1–14 per suit for Minor Arcana
  name: string; // Display name
  keywords: string[]; // 3–5 upright keywords (used in LLM prompts)
  imageUrl: string; // Relative path resolved against /public
  suit?: Suit; // undefined for Major Arcana
}

// ─── Spread / Draw ────────────────────────────────────────────────────────────

/**
 * "today" is the one card of a daily reading; past, present and future the
 * 3-card spread; the Horseshoe adds hidden, obstacle, others, advice and direction.
 */
export type SpreadPosition =
  "today" | "past" | "present" | "future" | "hidden" | "obstacle" | "others" | "advice" | "direction";

export interface DrawnCard {
  card: Card;
  position: SpreadPosition;
}

// ─── API Contract ─────────────────────────────────────────────────────────────

export interface ReadingRequest {
  readingType: import("@/lib/spreads").ReadingType;
  cardIds: string[];
  language: import("@/lib/translations").Language;
  intention: string | null;
}

export interface CardInterpretation {
  short: string; // 1-2 sentences — shown by default
  long: string; // full paragraph — revealed on "Show more"
}

/** Matches the shape returned by POST /api/reading */
export interface ReadingResponse {
  title: string;
  summary: string;
  position_labels: string[]; // AI-chosen labels, one per card in spread order
  interpretations: CardInterpretation[]; // one per card, in spread order
  /** How the cards speak to each other; empty for a single card, missing in older readings. */
  together?: string;
  reflection_questions: string[];
  actions: string[];
  closing: string;
}

// ─── Reading State Machine ────────────────────────────────────────────────────

/**
 * idle     — waiting to start
 * drawing  — cards drawn, awaiting user confirmation
 * loading  — POST /api/reading in flight
 * result   — reading received, displayed
 * error    — fetch failed
 */
export type ReadingPhase =
  | "idle"
  | "intention" // user choosing their approach
  | "drawing"
  | "loading"
  | "result"
  | "error";

/** Why a reading request failed: out of quota, no answer in time, or anything else. */
export type ReadingError = "busy" | "limit" | "timeout" | "failed";

export interface ReadingState {
  phase: ReadingPhase;
  drawnCards: DrawnCard[];
  reading: ReadingResponse | null;
  error: ReadingError | null;
  intention: string | null;
  /** The kind of reading chosen (lib/spreads); null until one is chosen. */
  readingType: import("@/lib/spreads").ReadingType | null;
  /** The reading was restored after sign-in left the page, with a save pending. */
  resume: ResumedSave | null;
}

/** A reading kept across a sign-in that left the page (see lib/pending-reading). */
export interface ResumedSave {
  /** The one-time code in `?resume=` and in the stored entry. */
  nonce: string;
  /** Only this account may have it saved automatically; null for whoever signs in. */
  userId: string | null;
  /** Save it as soon as the reader is signed in. False after one try or a failed sign-in. */
  autoSave: boolean;
}

export interface SaveReadingRequest {
  cardIds: string[];
  intention: string | null;
  reading: ReadingResponse;
}

export interface FeedbackRequest {
  type: "bug" | "idea" | "general";
  message: string;
  email?: string;
}

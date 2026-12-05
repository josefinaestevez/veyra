// ─── Card Data ────────────────────────────────────────────────────────────────

export type Suit = "wands" | "cups" | "swords" | "pentacles";

export interface Card {
  id: string;          // kebab-case, matches image filename
  number: number;      // 0–21 for Major Arcana; 1–14 per suit for Minor Arcana
  name: string;        // Display name
  keywords: string[];  // 3–5 upright keywords (used in LLM prompts)
  imageUrl: string;    // Relative path resolved against /public
  description: { en: string; es: string }; // Reflective meaning — shown in the Learn section
  suit?: Suit;         // undefined for Major Arcana
}

// ─── Spread / Draw ────────────────────────────────────────────────────────────

export type SpreadPosition = "past" | "present" | "future";

export interface DrawnCard {
  card: Card;
  position: SpreadPosition;
}

// ─── API Contract ─────────────────────────────────────────────────────────────

export interface ReadingRequest {
  cardIds: string[];
  language: import("@/lib/translations").Language;
  intention: string | null;
}

export interface CardInterpretation {
  short: string;  // 1-2 sentences — shown by default
  long: string;   // full paragraph — revealed on "Show more"
}

/** Matches the shape returned by POST /api/reading */
export interface ReadingResponse {
  title: string;
  summary: string;
  position_labels: string[];  // AI-chosen labels, one per card in spread order
  interpretations: CardInterpretation[];  // one per card, in spread order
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
  | "intention"    // user choosing their approach
  | "suggesting"   // Gemini call in-flight for question suggestions
  | "drawing"
  | "loading"
  | "result"
  | "error";

export type DeckFilter = "full" | "major";

export interface ReadingState {
  phase: ReadingPhase;
  drawnCards: DrawnCard[];
  reading: ReadingResponse | null;
  error: string | null;
  intention: string | null;
  suggestedQuestions: string[];
  deckFilter: DeckFilter;
  /** The reading was restored after a sign-in redirect, with a save pending. */
  restored: boolean;
}

export interface SaveReadingRequest {
  cardIds: string[];
  intention: string | null;
  reading: ReadingResponse;
}

export interface SuggestQuestionsRequest {
  context: string;
  language: import("@/lib/translations").Language;
}

export interface SuggestQuestionsResponse {
  questions: string[];
}

export interface FeedbackRequest {
  type: "bug" | "idea" | "general";
  message: string;
  email?: string;
}

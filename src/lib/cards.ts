import { MAJOR_ARCANA, SPREAD_POSITIONS } from "@/constants/majorArcana";
import { MINOR_ARCANA } from "@/constants/minorArcana";
import { KEYWORDS_ES, MAJOR_NAMES_ES, RANKS_ES, SUITS_ES } from "@/constants/cardNamesEs";
import type { Language } from "@/lib/translations";
import { Card, DrawnCard } from "@/types";

export const ALL_CARDS: Card[] = [...MAJOR_ARCANA, ...MINOR_ARCANA];

const CARDS_BY_ID = new Map(ALL_CARDS.map((card) => [card.id, card]));

export function getCard(id: string): Card | undefined {
  return CARDS_BY_ID.get(id);
}

/** The card's name in the reader's language. Falls back to the English name. */
export function cardName(card: Card, language: Language): string {
  if (language === "en") return card.name;
  if (card.suit) {
    const rank = RANKS_ES[card.number - 1];
    return rank ? `${rank} de ${SUITS_ES[card.suit]}` : card.name;
  }
  return MAJOR_NAMES_ES[card.id] ?? card.name;
}

/** The card's keywords in the reader's language. Untranslated ones stay in English. */
export function cardKeywords(card: Card, language: Language): string[] {
  if (language === "en") return card.keywords;
  return card.keywords.map((keyword) => KEYWORDS_ES[keyword] ?? keyword);
}

/** Lower case without accents, so a search for "corazon" finds "corazón". */
export function searchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function toSpread(cards: Card[]): DrawnCard[] {
  return cards.map((card, index) => ({ card, position: SPREAD_POSITIONS[index] }));
}

/**
 * Rebuilds a spread from card ids using the server-side deck, so card names
 * and keywords never come from the client. Returns null if any id is unknown.
 */
export function spreadFromIds(ids: readonly string[]): DrawnCard[] | null {
  const cards = ids.map(getCard);
  if (cards.some((card) => card === undefined)) return null;
  return toSpread(cards as Card[]);
}

/**
 * Swaps a stored card for the current deck entry so saved readings pick up
 * renamed cards and new image paths. Unknown ids keep their stored data.
 */
export function resolveDrawnCards(drawnCards: readonly DrawnCard[]): DrawnCard[] {
  return drawnCards.map((drawnCard) => {
    const card = getCard(drawnCard.card.id);
    return card ? { ...drawnCard, card } : drawnCard;
  });
}

/**
 * Fisher-Yates shuffle — pure, no side effects.
 * Returns a new shuffled array without mutating the input.
 */
function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Draws a spread: one unique major arcana card for each position. */
export function drawCards(): DrawnCard[] {
  return toSpread(shuffle(MAJOR_ARCANA).slice(0, SPREAD_POSITIONS.length));
}

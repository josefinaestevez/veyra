import { MAJOR_ARCANA, SPREAD_POSITIONS } from "@/constants/majorArcana";
import { MINOR_ARCANA } from "@/constants/minorArcana";
import { Card, DeckFilter, DrawnCard } from "@/types";

export const ALL_CARDS: Card[] = [...MAJOR_ARCANA, ...MINOR_ARCANA];

const CARDS_BY_ID = new Map(ALL_CARDS.map((card) => [card.id, card]));

export function getCard(id: string): Card | undefined {
  return CARDS_BY_ID.get(id);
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

/**
 * Draw `n` unique cards from the deck and bind each to a spread position.
 * Supports 1–3 cards (constrained by SPREAD_POSITIONS length).
 */
export function drawCards(n: 1 | 2 | 3 = 3, filter: DeckFilter = "full"): DrawnCard[] {
  const deck = filter === "major" ? MAJOR_ARCANA : ALL_CARDS;
  return toSpread(shuffle(deck).slice(0, n));
}

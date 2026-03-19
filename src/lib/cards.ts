import { MAJOR_ARCANA, SPREAD_POSITIONS } from "@/constants/majorArcana";
import { MINOR_ARCANA } from "@/constants/minorArcana";
import { Card, DeckFilter, DrawnCard } from "@/types";

export const ALL_CARDS: Card[] = [...MAJOR_ARCANA, ...MINOR_ARCANA];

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
  const shuffled = shuffle(deck);
  return shuffled.slice(0, n).map((card, index) => ({
    card,
    position: SPREAD_POSITIONS[index],
  }));
}

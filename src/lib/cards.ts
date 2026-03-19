import { MAJOR_ARCANA, SPREAD_POSITIONS } from "@/constants/majorArcana";
import { DrawnCard } from "@/types";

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
 * Draw `n` unique cards from the Major Arcana and bind each to a spread position.
 * Currently supports 1–3 cards (constrained by SPREAD_POSITIONS length).
 */
export function drawCards(n: 1 | 2 | 3 = 3): DrawnCard[] {
  const shuffled = shuffle(MAJOR_ARCANA);
  return shuffled.slice(0, n).map((card, index) => ({
    card,
    position: SPREAD_POSITIONS[index],
  }));
}

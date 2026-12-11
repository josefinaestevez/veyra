import { MAJOR_ARCANA } from "@/constants/majorArcana";
import { MINOR_ARCANA } from "@/constants/minorArcana";
import { KEYWORDS_ES, MAJOR_NAMES_ES, RANKS_ES, SUITS_ES } from "@/constants/cardNamesEs";
import type { Language } from "@/lib/translations";
import { SPREADS, positionsForCount, type ReadingType, type Spread } from "@/lib/spreads";
import { Card, DrawnCard, SpreadPosition } from "@/types";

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

function toSpread(cards: Card[], positions: readonly SpreadPosition[]): DrawnCard[] {
  return cards.map((card, index) => ({ card, position: positions[index] }));
}

/** The cards a spread is drawn from. */
export function deckFor(spread: Spread): Card[] {
  return spread.deck === "major" ? MAJOR_ARCANA : ALL_CARDS;
}

/**
 * Rebuilds a spread from card ids using the server-side deck, so card names
 * and keywords never come from the client. Returns null if any id is unknown
 * or no spread has that many cards (lib/spreads).
 */
export function spreadFromIds(ids: readonly string[]): DrawnCard[] | null {
  const positions = positionsForCount(ids.length);
  const cards = ids.map(getCard);
  if (!positions || cards.some((card) => card === undefined)) return null;
  return toSpread(cards as Card[], positions);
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

/** Draws a spread of the given type: one unique card from its deck for each position. */
export function drawCards(type: ReadingType): DrawnCard[] {
  const spread = SPREADS[type];
  return toSpread(shuffle(deckFor(spread)).slice(0, spread.positions.length), spread.positions);
}

import { EXPANDED_MAJOR, EXPANDED_MINOR } from "@/constants/expandedDescriptions";
import type { Language } from "@/lib/translations";
import type { Card } from "@/types";

/** A card's reflective meaning in both languages. */
export type CardDescription = { en: string; es: string };

/**
 * The only module that imports the long descriptions (about 100 KB). Import it
 * from the card library and the card page only, so the reading flow doesn't
 * load them.
 */
export function cardDescription(card: Pick<Card, "id" | "suit">): CardDescription {
  const description = card.suit ? EXPANDED_MINOR[card.id] : EXPANDED_MAJOR[card.id];
  if (!description) throw new Error(`No description for card "${card.id}"`);
  return description;
}

/** The card's description in the reader's language. */
export function cardDescriptionText(card: Pick<Card, "id" | "suit">, language: Language): string {
  return cardDescription(card)[language];
}

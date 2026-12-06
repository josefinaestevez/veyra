import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MAJOR_ARCANA } from "./majorArcana";
import { CUPS, MINOR_ARCANA, PENTACLES, SWORDS, WANDS } from "./minorArcana";
import { EXPANDED_MAJOR, EXPANDED_MINOR } from "./expandedDescriptions";
import { KEYWORDS_ES, MAJOR_NAMES_ES, RANKS_ES, SUITS_ES } from "./cardNamesEs";
import { ALL_CARDS, cardKeywords, cardName } from "@/lib/cards";
import { cardDescription, cardDescriptionText } from "@/lib/cardDescriptions";
import type { Suit } from "@/types";

const PUBLIC_DIR = join(process.cwd(), "public");
const SUITS: Record<Suit, typeof WANDS> = { wands: WANDS, cups: CUPS, swords: SWORDS, pentacles: PENTACLES };

/** Fails with the card id and field, so a gap in the data is easy to find. */
function expectText(value: unknown, label: string) {
  expect(typeof value, label).toBe("string");
  expect((value as string).trim(), label).not.toBe("");
}

describe("deck", () => {
  it("has 22 major and 56 minor arcana, 78 in all", () => {
    expect(MAJOR_ARCANA).toHaveLength(22);
    expect(MINOR_ARCANA).toHaveLength(56);
    expect(ALL_CARDS).toHaveLength(78);
  });

  it("has unique kebab-case ids", () => {
    const ids = ALL_CARDS.map((card) => card.id);
    expect(new Set(ids).size).toBe(78);
    for (const id of ids) expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });

  it("has unique English names", () => {
    expect(new Set(ALL_CARDS.map((card) => card.name)).size).toBe(78);
  });

  it("numbers the major arcana 0 to 21, without a suit", () => {
    expect(MAJOR_ARCANA.map((card) => card.number)).toEqual([...Array(22).keys()]);
    for (const card of MAJOR_ARCANA) expect(card.suit, card.id).toBeUndefined();
  });

  it("numbers each suit 1 to 14, with the right suit", () => {
    for (const [suit, cards] of Object.entries(SUITS)) {
      expect(
        cards.map((card) => card.number),
        suit,
      ).toEqual([...Array(14).keys()].map((i) => i + 1));
      for (const card of cards) expect(card.suit, card.id).toBe(suit);
    }
  });
});

describe.each(ALL_CARDS.map((card) => [card.id, card] as const))("%s", (id, card) => {
  it("has a name, 3 to 5 keywords and a description in English and Spanish", () => {
    expectText(card.name, `${id}: name`);
    expect(card.keywords.length, `${id}: keywords`).toBeGreaterThanOrEqual(3);
    expect(card.keywords.length, `${id}: keywords`).toBeLessThanOrEqual(5);
    for (const keyword of card.keywords) expectText(keyword, `${id}: keyword`);
    expect(new Set(card.keywords).size, `${id}: repeated keyword`).toBe(card.keywords.length);
    expectText(cardDescription(card).en, `${id}: description.en`);
    expectText(cardDescription(card).es, `${id}: description.es`);
  });

  it("has an expanded description in English and Spanish", () => {
    const expanded = card.suit ? EXPANDED_MINOR[id] : EXPANDED_MAJOR[id];
    expect(expanded, `${id}: expanded description`).toBeDefined();
    expectText(expanded?.en, `${id}: expanded.en`);
    expectText(expanded?.es, `${id}: expanded.es`);
    expect(cardDescription(card), id).toBe(expanded);
    expect(cardDescriptionText(card, "es"), id).toBe(expanded?.es);
  });

  it("has a Spanish name and Spanish keywords", () => {
    expectText(cardName(card, "es"), `${id}: Spanish name`);
    if (!card.suit) expectText(MAJOR_NAMES_ES[id], `${id}: MAJOR_NAMES_ES`);
    for (const keyword of card.keywords) expectText(KEYWORDS_ES[keyword], `${id}: KEYWORDS_ES["${keyword}"]`);
    expect(cardKeywords(card, "es"), id).toHaveLength(card.keywords.length);
  });

  it("has its image in public/", () => {
    const folder = card.suit ?? "major";
    expect(card.imageUrl, id).toBe(`/images/cards/${folder}/${id}.jpg`);
    expect(existsSync(join(PUBLIC_DIR, card.imageUrl)), `${id}: missing public${card.imageUrl}`).toBe(true);
  });
});

describe("Spanish names", () => {
  it("names the 22 major arcana and nothing else", () => {
    expect(Object.keys(MAJOR_NAMES_ES).sort()).toEqual(MAJOR_ARCANA.map((card) => card.id).sort());
    for (const [id, name] of Object.entries(MAJOR_NAMES_ES)) expectText(name, id);
  });

  it("has 14 ranks and 4 suits", () => {
    expect(RANKS_ES).toHaveLength(14);
    for (const rank of RANKS_ES) expectText(rank, "rank");
    expect(Object.keys(SUITS_ES).sort()).toEqual(Object.keys(SUITS).sort());
    for (const [suit, name] of Object.entries(SUITS_ES)) expectText(name, suit);
  });

  it("has no keyword translations left blank", () => {
    for (const [keyword, translation] of Object.entries(KEYWORDS_ES)) expectText(translation, keyword);
  });
});

describe("card data", () => {
  it("carries no description: it is looked up in lib/cardDescriptions, not patched in at import", () => {
    for (const card of ALL_CARDS) expect(Object.keys(card), card.id).not.toContain("description");
  });
});

describe("expanded descriptions", () => {
  it("has no entries for cards that are not in the deck", () => {
    expect(Object.keys(EXPANDED_MAJOR).sort()).toEqual(MAJOR_ARCANA.map((card) => card.id).sort());
    expect(Object.keys(EXPANDED_MINOR).sort()).toEqual(MINOR_ARCANA.map((card) => card.id).sort());
  });
});

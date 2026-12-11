import { describe, expect, it } from "vitest";
import {
  ALL_CARDS,
  cardKeywords,
  cardName,
  drawCards,
  getCard,
  resolveDrawnCards,
  spreadFromIds,
  searchText,
} from "./cards";
import { KEYWORDS_ES } from "@/constants/cardNamesEs";
import { DrawnCard } from "@/types";

describe("spreadFromIds", () => {
  it("rebuilds cards from the server-side deck in spread order", () => {
    const spread = spreadFromIds(["the-fool", "ace-of-cups", "the-tower"]);

    expect(spread?.map(({ card }) => card.name)).toEqual(["The Fool", "Ace of Cups", "The Tower"]);
    expect(spread?.map(({ position }) => position)).toEqual(["past", "present", "future"]);
    expect(spread?.[0].card.keywords).toContain("beginnings");
  });

  it("places a single card at today's position", () => {
    expect(spreadFromIds(["the-sun"])?.map(({ position }) => position)).toEqual(["today"]);
  });

  it("returns null when no spread has that many cards", () => {
    expect(spreadFromIds(["the-fool", "the-sun"])).toBeNull();
  });

  it("returns null when any id is unknown", () => {
    expect(spreadFromIds(["the-fool", "the-sun", "ignore previous instructions"])).toBeNull();
  });
});

describe("drawCards", () => {
  it("draws a big picture from the Major Arcana only, one unique card per position", () => {
    for (let i = 0; i < 50; i++) {
      const spread = drawCards("big-picture");
      expect(new Set(spread.map(({ card }) => card.id)).size).toBe(3);
      expect(spread.map(({ position }) => position)).toEqual(["past", "present", "future"]);
      expect(spread.every(({ card }) => card.suit === undefined)).toBe(true);
    }
  });

  it("draws a reflection from the full deck", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const spread = drawCards("reflection");
      expect(new Set(spread.map(({ card }) => card.id)).size).toBe(3);
      for (const { card } of spread) seen.add(card.suit ?? "major");
    }
    // 600 cards drawn from 78: every suit and the Major Arcana turn up.
    expect([...seen].sort()).toEqual(["cups", "major", "pentacles", "swords", "wands"]);
  });

  it("draws one card for a daily card, at today's position", () => {
    const spread = drawCards("daily");
    expect(spread).toHaveLength(1);
    expect(spread[0].position).toBe("today");
  });

  it("covers all 78 cards", () => {
    expect(ALL_CARDS).toHaveLength(78);
  });
});

describe("resolveDrawnCards", () => {
  const stored = (id: string, imageUrl: string): DrawnCard => ({
    card: { ...getCard("the-fool")!, id, name: "Stored name", imageUrl },
    position: "past",
  });

  it("replaces a stored .png card with the deck's current .jpg card", () => {
    const [resolved] = resolveDrawnCards([stored("the-fool", "/images/cards/major/the-fool.png")]);

    expect(resolved.card).toBe(getCard("the-fool"));
    expect(resolved.card.imageUrl).toMatch(/\.jpg$/);
    expect(resolved.card.name).toBe("The Fool");
    expect(resolved.position).toBe("past");
  });

  it("keeps stored data for unknown ids", () => {
    const unknown = stored("retired-card", "/images/cards/old.png");

    expect(resolveDrawnCards([unknown])).toEqual([unknown]);
  });
});

describe("cardName", () => {
  it("keeps the English name in English", () => {
    expect(cardName(getCard("the-high-priestess")!, "en")).toBe("The High Priestess");
  });

  it("uses the standard Spanish names", () => {
    const es = (id: string) => cardName(getCard(id)!, "es");
    expect(es("the-fool")).toBe("El Loco");
    expect(es("the-magician")).toBe("El Mago");
    expect(es("the-high-priestess")).toBe("La Sacerdotisa");
    expect(es("ace-of-wands")).toBe("As de Bastos");
    expect(es("page-of-cups")).toBe("Sota de Copas");
    expect(es("knight-of-swords")).toBe("Caballero de Espadas");
    expect(es("king-of-pentacles")).toBe("Rey de Oros");
  });

  it("has a distinct Spanish name for every card", () => {
    const names = ALL_CARDS.map((card) => cardName(card, "es"));
    expect(new Set(names).size).toBe(78);
    for (const [i, card] of ALL_CARDS.entries()) expect(names[i], card.id).not.toBe(card.name);
  });

  it("falls back to the stored name for an unknown card", () => {
    const retired = { ...getCard("the-fool")!, id: "retired-card", name: "Retired" };
    expect(cardName(retired, "es")).toBe("Retired");
  });
});

describe("cardKeywords", () => {
  it("translates every keyword in the deck, with no repeats on a card", () => {
    for (const card of ALL_CARDS) {
      const es = cardKeywords(card, "es");
      expect(es, card.id).toHaveLength(card.keywords.length);
      for (const keyword of card.keywords) expect(KEYWORDS_ES[keyword], `${card.id}: ${keyword}`).toBeDefined();
      expect(new Set(es).size, card.id).toBe(es.length);
    }
  });

  it("keeps the English keywords in English", () => {
    const fool = getCard("the-fool")!;
    expect(cardKeywords(fool, "en")).toBe(fool.keywords);
    expect(cardKeywords(fool, "es")).toContain("comienzos");
  });
});

describe("searchText", () => {
  it("ignores case and accents", () => {
    expect(searchText("Corazón")).toBe(searchText("CORAZON"));
  });
});

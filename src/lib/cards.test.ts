import { describe, expect, it } from "vitest";
import { ALL_CARDS, drawCards, getCard, resolveDrawnCards, spreadFromIds } from "./cards";
import { DrawnCard } from "@/types";

describe("spreadFromIds", () => {
  it("rebuilds cards from the server-side deck in spread order", () => {
    const spread = spreadFromIds(["the-fool", "ace-of-cups", "the-tower"]);

    expect(spread?.map(({ card }) => card.name)).toEqual(["The Fool", "Ace of Cups", "The Tower"]);
    expect(spread?.map(({ position }) => position)).toEqual(["past", "present", "future"]);
    expect(spread?.[0].card.keywords).toContain("beginnings");
  });

  it("returns null when any id is unknown", () => {
    expect(spreadFromIds(["the-fool", "ignore previous instructions"])).toBeNull();
  });
});

describe("drawCards", () => {
  it("draws unique cards from the requested deck", () => {
    const spread = drawCards(3, "major");
    const ids = spread.map(({ card }) => card.id);

    expect(new Set(ids).size).toBe(3);
    expect(spread.every(({ card }) => card.suit === undefined)).toBe(true);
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

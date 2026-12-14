import { describe, expect, it } from "vitest";
import { SYSTEM_PROMPT, buildUserPrompt, cardKind, spreadBalance } from "./reading-prompt";
import { getCard, spreadFromIds } from "./cards";

describe("SYSTEM_PROMPT", () => {
  it("asks for the cards together, empty for a single card", () => {
    expect(SYSTEM_PROMPT).toContain('"together": string');
    expect(SYSTEM_PROMPT).toContain("For a single card, an empty string.");
  });
});

describe("cardKind", () => {
  it.each([
    ["the-tower", "Major Arcana"],
    ["three-of-cups", "Minor Arcana, Cups"],
    ["page-of-wands", "Minor Arcana, Wands, court card (Page)"],
    ["king-of-pentacles", "Minor Arcana, Pentacles, court card (King)"],
  ])("describes %s", (id, kind) => {
    expect(cardKind(getCard(id)!)).toBe(kind);
  });
});

describe("spreadBalance", () => {
  it("counts the Major Arcana and each suit", () => {
    const cards = spreadFromIds(["the-tower", "three-of-cups", "queen-of-cups"])!;
    expect(spreadBalance(cards)).toBe("Balance of the spread: 1 Major Arcana, 2 Cups.");
  });

  it("notes a spread with no Major Arcana", () => {
    const cards = spreadFromIds(["ace-of-wands", "two-of-swords", "ten-of-pentacles"])!;
    expect(spreadBalance(cards)).toBe("Balance of the spread: 0 Major Arcana, 1 Wands, 1 Swords, 1 Pentacles.");
  });

  it("says nothing for a single card or a Major Arcana only spread", () => {
    expect(spreadBalance(spreadFromIds(["ace-of-wands"])!)).toBeNull();
    expect(spreadBalance(spreadFromIds(["the-fool", "the-sun", "the-moon"])!)).toBeNull();
  });
});

describe("buildUserPrompt", () => {
  it("describes a big picture as Major Arcana only, with no balance line", () => {
    const prompt = buildUserPrompt({
      readingType: "big-picture",
      cards: spreadFromIds(["the-fool", "the-sun", "the-moon"])!,
      language: "en",
      intention: null,
    });
    expect(prompt).toContain("drawn from the 22 Major Arcana only");
    expect(prompt).toContain("- PAST: The Fool — Major Arcana (keywords:");
    expect(prompt).not.toContain("Balance");
  });

  it("explains the Horseshoe's positions for a deeper reading", () => {
    const prompt = buildUserPrompt({
      readingType: "deeper",
      cards: spreadFromIds([
        "the-fool",
        "ace-of-cups",
        "the-tower",
        "two-of-swords",
        "page-of-wands",
        "the-star",
        "ten-of-pentacles",
      ])!,
      language: "en",
      intention: "Should I move?",
    });
    expect(prompt).toContain("7-card deeper reading (the Horseshoe spread)");
    expect(prompt).toContain("never a prediction");
    expect(prompt).toContain("- DIRECTION: Ten of Pentacles — Minor Arcana, Pentacles (keywords:");
    expect(prompt).toContain("Balance of the spread: 3 Major Arcana, 1 Cups, 1 Swords, 1 Wands, 1 Pentacles.");
  });

  it("adds the balance, the intention and the Spanish instruction to a reflection", () => {
    const prompt = buildUserPrompt({
      readingType: "reflection",
      cards: spreadFromIds(["the-fool", "ace-of-cups", "two-of-cups"])!,
      language: "es",
      intention: "¿Qué evito?",
    });
    expect(prompt).toMatch(/^IMPORTANT: Respond entirely in Spanish/);
    expect(prompt).toContain('"¿Qué evito?"');
    expect(prompt).toContain("drawn from the full 78-card deck");
    expect(prompt).toContain("Balance of the spread: 1 Major Arcana, 2 Cups.");
    // Only the Spanish name: "Ace of Cups (As de Copas)" led the model to write
    // "As de Copas (As de Copas)" (#259).
    expect(prompt).toContain("- PRESENT: As de Copas — Minor Arcana, Cups");
    expect(prompt).toContain("- PAST: El Loco — Major Arcana");
    expect(prompt).not.toContain("Ace of Cups");
    expect(prompt).not.toMatch(/\(As de Copas\)|\(El Loco\)/);
    expect(prompt).toContain("Bastos, Copas, Espadas and Oros");
  });
});

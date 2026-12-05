import { describe, expect, it } from "vitest";
import { savedReadingsLabel, spreadLabel, translations, withCount } from "./translations";

const { en, es } = translations;

/** Every key path in a translations object, e.g. "journal.title". */
function keyPaths(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" && child !== null ? keyPaths(child, `${prefix}${key}.`) : [`${prefix}${key}`],
  );
}

describe("translations", () => {
  it("has the same keys in English and Spanish, none empty", () => {
    expect(keyPaths(es)).toEqual(keyPaths(en));
    for (const path of keyPaths(es)) {
      const value = path.split(".").reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], es);
      expect(value, path).not.toBe("");
    }
  });
});

describe("withCount", () => {
  it("fills every {count}", () => {
    expect(withCount("{count} of {count}", 2)).toBe("2 of 2");
  });
});

describe("savedReadingsLabel", () => {
  it("uses the singular for one reading", () => {
    expect(savedReadingsLabel(en, 1)).toBe("1 reading saved");
    expect(savedReadingsLabel(es, 1)).toBe("1 lectura guardada");
  });

  it("uses the plural otherwise", () => {
    expect(savedReadingsLabel(en, 3)).toBe("3 readings saved");
    expect(savedReadingsLabel(es, 3)).toBe("3 lecturas guardadas");
  });
});

describe("spreadLabel", () => {
  it("names a single card and multi-card spreads", () => {
    expect(spreadLabel(en, 1)).toBe("Single card");
    expect(spreadLabel(es, 1)).toBe("Carta única");
    expect(spreadLabel(en, 3)).toBe("3-card spread");
    expect(spreadLabel(es, 3)).toBe("Tirada de 3 cartas");
  });
});

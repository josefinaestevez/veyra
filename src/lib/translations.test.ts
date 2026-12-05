import { describe, expect, it } from "vitest";
import { savedReadingsLabel, spreadLabel, translations, withCount } from "./translations";

const { en, es } = translations;

/** Every key path in a translations object, e.g. "journal.title". */
function keyPaths(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" && child !== null ? keyPaths(child, `${prefix}${key}.`) : [`${prefix}${key}`],
  );
}

function valueAt(root: object, path: string): unknown {
  return path.split(".").reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], root);
}

/** The {placeholders} in a template, sorted. */
function placeholders(text: string): string[] {
  return (text.match(/\{\w+\}/g) ?? []).sort();
}

describe("translations", () => {
  it("has the same keys in English and Spanish, at every depth", () => {
    expect(keyPaths(es).sort()).toEqual(keyPaths(en).sort());
    expect(keyPaths(en).length).toBeGreaterThan(0);
  });

  it("has a non-blank string for every key in both languages", () => {
    for (const [language, root] of Object.entries(translations)) {
      for (const path of keyPaths(root)) {
        const value = valueAt(root, path);
        expect(typeof value, `${language}.${path}`).toBe("string");
        expect((value as string).trim(), `${language}.${path}`).not.toBe("");
      }
    }
  });

  it("uses the same {placeholders} in both languages", () => {
    for (const path of keyPaths(en)) {
      expect(placeholders(valueAt(es, path) as string), path).toEqual(placeholders(valueAt(en, path) as string));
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

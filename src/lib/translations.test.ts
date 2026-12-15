import { describe, expect, it } from "vitest";
import {
  authModalLabels,
  privacyParagraphs,
  readingLabel,
  savedReadingsLabel,
  showingLabel,
  spreadLabel,
  translations,
  withCount,
} from "./translations";

const { en, es } = translations;

/** Every key path in a translations object, e.g. "journal.title". */
function keyPaths(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" && child !== null ? keyPaths(child, `${prefix}${key}.`) : [`${prefix}${key}`]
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

describe("Spanish copy", () => {
  // Spain Spanish with tú ("elige", "comprueba"), never the voseo forms.
  const VOSEO =
    /(?<!\p{L})(vos|podés|tenés|querés|sabés|elegí|revisá|probá|escribí|comprobá|intentá|volvé|abrí|pedí|usá)(?!\p{L})/iu;

  it("catches the voseo forms", () => {
    expect("Elegí otra contraseña.").toMatch(VOSEO);
    expect("Revisá tu correo").toMatch(VOSEO);
    expect("Elige otra contraseña.").not.toMatch(VOSEO);
  });

  it("uses tú, not vos", () => {
    for (const path of keyPaths(es)) {
      expect(valueAt(es, path) as string, path).not.toMatch(VOSEO);
    }
  });
});

describe("authModalLabels", () => {
  it("names the window and its button for each view", () => {
    expect(authModalLabels(en, "signup").title).toBe(en.authModal.createTitle);
    expect(authModalLabels(en, "signup", true)).toEqual({
      title: "Save your reading",
      subtitle: "Create a free account to build your journal",
      submit: "Create account",
    });
    expect(authModalLabels(en, "signin")).toEqual({
      title: "Welcome back",
      subtitle: "Sign in to access your journal",
      submit: "Sign in",
    });
    expect(authModalLabels(en, "reset")).toEqual({
      title: "Reset your password",
      subtitle: "Enter your email and we'll send you a link to choose a new one",
      submit: "Send reset link",
    });
    expect(authModalLabels(es, "reset").submit).toBe("Enviar enlace");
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

describe("readingLabel", () => {
  it("names the reading type the reader chose", () => {
    expect(readingLabel(en, "deeper", 7)).toBe("Deeper reading");
    expect(readingLabel(es, "big-picture", 3)).toBe("Visión de conjunto");
    expect(readingLabel(en, "reflection", 3)).toBe("Reflection");
  });

  it("names a saved reading by its size where only one type has that many cards", () => {
    expect(readingLabel(en, null, 1)).toBe("Daily card");
    expect(readingLabel(es, null, 7)).toBe("Lectura profunda");
    // Reflection and Big picture both have 3 cards; old readings had 2.
    expect(readingLabel(en, null, 3)).toBe("3-card spread");
    expect(readingLabel(es, null, 2)).toBe("Tirada de 2 cartas");
  });
});

describe("privacyParagraphs", () => {
  const paragraphs = ["About accounts.", { appleSignIn: "About Apple." }, "About readings."];

  it("shows the Sign in with Apple paragraph only while Apple is offered", () => {
    expect(privacyParagraphs(paragraphs, true)).toEqual(["About accounts.", "About Apple.", "About readings."]);
    expect(privacyParagraphs(paragraphs, false)).toEqual(["About accounts.", "About readings."]);
  });

  it("names Apple only in that paragraph, in each language", () => {
    for (const t of [en, es]) {
      const shown = t.privacy.sections.flatMap((section) => privacyParagraphs(section.paragraphs, false));
      expect(shown.join(" ")).not.toMatch(/Apple/);
      expect(t.account.confirmLost.join(" ")).not.toMatch(/Apple/);
    }
  });
});

describe("showingLabel", () => {
  it("fills in both numbers in each language", () => {
    expect(showingLabel(en, 20, 45)).toBe("Showing 20 of 45");
    expect(showingLabel(es, 20, 45)).toBe("Mostrando 20 de 45");
  });
});

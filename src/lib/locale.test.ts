import { describe, expect, it } from "vitest";
import { formatReadingDate, LOCALES } from "./locale";

describe("formatReadingDate", () => {
  const iso = "2026-12-05T15:00:00Z";

  it("formats in English", () => {
    expect(formatReadingDate(iso, "en", "UTC")).toBe("December 5, 2026");
  });

  it("formats in Spanish", () => {
    expect(formatReadingDate(iso, "es", "UTC")).toBe("5 de diciembre de 2026");
  });

  it("uses the given time zone for the day", () => {
    const lateEvening = "2026-12-06T01:30:00Z";
    expect(formatReadingDate(lateEvening, "es", "UTC")).toBe("6 de diciembre de 2026");
    expect(formatReadingDate(lateEvening, "es", "America/Argentina/Buenos_Aires")).toBe("5 de diciembre de 2026");
  });

  it("uses Rioplatense Spanish, like the voseo copy", () => {
    expect(LOCALES.es).toBe("es-AR");
  });
});

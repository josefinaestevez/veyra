import { afterEach, describe, expect, it, vi } from "vitest";
import { BusyError, LimitError, fetchReading } from "./api";
import { spreadFromIds } from "./cards";

const spread = spreadFromIds(["the-fool"])!;

function stubFetch(status: number, body: string) {
  vi.stubGlobal("fetch", async () => new Response(body, { status }));
}

describe("API client errors", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("throws BusyError for a 503 busy response", async () => {
    stubFetch(503, '{"error":"busy"}');
    await expect(fetchReading("daily", spread, "en", null)).rejects.toBeInstanceOf(BusyError);
  });

  it("throws LimitError for a 429", async () => {
    stubFetch(429, '{"error":"Too many requests"}');
    await expect(fetchReading("daily", spread, "en", null)).rejects.toBeInstanceOf(LimitError);
  });

  it("does not treat an unrelated 429 as the reading limit", async () => {
    stubFetch(429, "Too Many Requests");
    await expect(fetchReading("daily", spread, "en", null)).rejects.not.toBeInstanceOf(LimitError);
  });

  it("throws a generic error for other failures", async () => {
    stubFetch(500, '{"error":"Could not generate a reading"}');
    const err = await fetchReading("daily", spread, "en", null).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(Error);
    expect(err).not.toBeInstanceOf(BusyError);
  });

  it("does not treat an unrelated 503 as busy", async () => {
    stubFetch(503, "Service Unavailable");
    await expect(fetchReading("daily", spread, "en", null)).rejects.not.toBeInstanceOf(BusyError);
  });

  it("sends the reading type with the card ids", async () => {
    const bodies: unknown[] = [];
    vi.stubGlobal("fetch", async (_url: string, init?: RequestInit) => {
      bodies.push(JSON.parse(String(init?.body)));
      return new Response("{}", { status: 200 });
    });
    await fetchReading("daily", spread, "es", "Q?");
    expect(bodies).toEqual([{ readingType: "daily", cardIds: ["the-fool"], language: "es", intention: "Q?" }]);
  });

  it("passes the abort signal on to fetch", async () => {
    const seen: (AbortSignal | null | undefined)[] = [];
    vi.stubGlobal("fetch", async (_url: string, init?: RequestInit) => {
      seen.push(init?.signal);
      return new Response("{}", { status: 200 });
    });
    const controller = new AbortController();
    await fetchReading("daily", spread, "en", null, controller.signal);
    expect(seen).toEqual([controller.signal]);
  });
});

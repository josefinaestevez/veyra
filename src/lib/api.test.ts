import { afterEach, describe, expect, it, vi } from "vitest";
import { BusyError, fetchReading, fetchSuggestions } from "./api";
import { spreadFromIds } from "./cards";

function stubFetch(status: number, body: string) {
  vi.stubGlobal("fetch", async () => new Response(body, { status }));
}

describe("API client errors", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("throws BusyError for a 503 busy response", async () => {
    stubFetch(503, '{"error":"busy"}');
    await expect(fetchSuggestions("ctx", "en")).rejects.toBeInstanceOf(BusyError);
  });

  it("throws a generic error for other failures", async () => {
    stubFetch(500, '{"error":"Could not suggest questions"}');
    const err = await fetchSuggestions("ctx", "en").catch((e: unknown) => e);
    expect(err).toBeInstanceOf(Error);
    expect(err).not.toBeInstanceOf(BusyError);
  });

  it("does not treat an unrelated 503 as busy", async () => {
    stubFetch(503, "Service Unavailable");
    await expect(fetchSuggestions("ctx", "en")).rejects.not.toBeInstanceOf(BusyError);
  });

  it("passes the abort signal on to fetch", async () => {
    const seen: (AbortSignal | null | undefined)[] = [];
    vi.stubGlobal("fetch", async (_url: string, init?: RequestInit) => {
      seen.push(init?.signal);
      return new Response('{"questions":[]}', { status: 200 });
    });
    const controller = new AbortController();
    await fetchSuggestions("ctx", "en", controller.signal);
    await fetchReading(spreadFromIds(["the-fool"])!, "en", null, controller.signal);
    expect(seen).toEqual([controller.signal, controller.signal]);
  });
});

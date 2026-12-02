import { afterEach, describe, expect, it, vi } from "vitest";
import { BusyError, fetchSuggestions } from "./api";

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
});

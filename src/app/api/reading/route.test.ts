import { beforeEach, describe, expect, it, vi } from "vitest";

const gemini = vi.hoisted(() => ({
  calls: 0,
  prompt: "",
  impl: async (): Promise<unknown> => ({}),
}));

// A plain stub rather than vi.fn: clearing a vi.fn that returned a rejected
// promise makes Vitest report that rejection as a test failure.
vi.mock("@/lib/gemini", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/gemini")>()),
  generateJson: (options: { prompt: string }) => {
    gemini.calls++;
    gemini.prompt = options.prompt;
    return gemini.impl();
  },
}));

function rejectWith(err: unknown) {
  gemini.impl = async () => {
    throw err;
  };
}

function resolveWith(value: unknown) {
  gemini.impl = async () => value;
}

import { GeminiBusyError } from "@/lib/gemini";
import { POST } from "./route";

let ip = 0;
function request(cardIds = ["the-fool", "the-magician", "the-high-priestess"], readingType?: string) {
  return new Request("http://localhost/api/reading", {
    method: "POST",
    headers: { "content-type": "application/json", "x-real-ip": `10.0.0.${++ip}` },
    body: JSON.stringify({ readingType, cardIds, language: "en", intention: null }),
  });
}

const quotaError = Object.assign(
  new Error(
    '{"error":{"code":429,"message":"Quota exceeded","status":"RESOURCE_EXHAUSTED","details":[{"@type":"type.googleapis.com/google.rpc.RetryInfo","retryDelay":"21s"}]}}'
  ),
  { status: 429 }
);

describe("POST /api/reading", () => {
  beforeEach(() => {
    gemini.calls = 0;
  });

  it("returns 503 busy with the API's retry delay on a quota error, without retrying", async () => {
    rejectWith(quotaError);
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(response.headers.get("Retry-After")).toBe("21");
    expect(await response.json()).toEqual({ error: "busy" });
    expect(gemini.calls).toBe(1);
  });

  it("returns 503 busy with a default Retry-After on a billing error", async () => {
    rejectWith(Object.assign(new Error("Payment Required"), { status: 402 }));
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(response.headers.get("Retry-After")).toBe("60");
    expect(JSON.stringify(await response.json())).not.toContain("Payment");
  });

  it("returns 503 busy when the app's call budget is spent", async () => {
    rejectWith(new GeminiBusyError(42));
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(response.headers.get("Retry-After")).toBe("42");
  });

  it("returns 503 busy with Retry-After 30 when Gemini stays overloaded", async () => {
    rejectWith(
      Object.assign(new Error('{"error":{"code":503,"message":"high demand","status":"UNAVAILABLE"}}'), {
        status: 503,
      })
    );
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(response.headers.get("Retry-After")).toBe("30");
    expect(await response.json()).toEqual({ error: "busy" });
  });

  it("limits one IP to 3 requests a minute, below the app-wide Gemini cap", async () => {
    resolveWith({});
    const from = () => {
      const limited = request();
      limited.headers.set("x-real-ip", "10.9.9.9");
      return limited;
    };
    for (let i = 0; i < 3; i++) expect((await POST(from())).status).not.toBe(429);
    expect((await POST(from())).status).toBe(429);
    expect(gemini.calls).toBe(3);
  });

  it("returns the reading on success", async () => {
    resolveWith({
      title: "t",
      summary: "s",
      position_labels: ["Past", "Present", "Future"],
      interpretations: [0, 1, 2].map((i) => ({ short: `a${i}`, long: `b${i}` })),
      reflection_questions: ["q?"],
      actions: ["a"],
      closing: "c",
    });
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect((await response.json()).title).toBe("t");
  });

  it("asks for a daily card's reading with its one card", async () => {
    resolveWith({
      title: "t",
      summary: "s",
      position_labels: ["Today"],
      interpretations: [{ short: "a", long: "b" }],
      reflection_questions: [],
      actions: [],
      closing: "c",
    });
    const response = await POST(request(["queen-of-swords"], "daily"));
    expect(response.status).toBe(200);
    expect((await response.json()).interpretations).toHaveLength(1);
    expect(gemini.prompt).toContain("This is a daily card");
    expect(gemini.prompt).toContain("- TODAY: Queen of Swords — Minor Arcana, Swords, court card (Queen)");
  });

  it("returns 400 for a Minor Arcana card in a big picture, without calling Gemini", async () => {
    const response = await POST(request(["the-fool", "ace-of-cups", "the-tower"], "big-picture"));
    expect(response.status).toBe(400);
    expect(gemini.calls).toBe(0);
  });

  it.each([[["the-fool"]], [["the-fool", "the-magician"]]])("returns 400 for a short spread (%j)", async (cardIds) => {
    resolveWith({});
    const response = await POST(request(cardIds));
    expect(response.status).toBe(400);
  });

  it("returns a generic 500 for other failures, such as a timeout", async () => {
    rejectWith(new DOMException("This operation was aborted", "AbortError"));
    const response = await POST(request());
    expect(response.status).toBe(500);
    expect(response.headers.get("Retry-After")).toBeNull();
  });
});

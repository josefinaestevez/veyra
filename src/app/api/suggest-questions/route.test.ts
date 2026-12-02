import { beforeEach, describe, expect, it, vi } from "vitest";

const gemini = vi.hoisted(() => ({
  calls: 0,
  impl: async (): Promise<unknown> => ({}),
}));

// A plain stub rather than vi.fn: clearing a vi.fn that returned a rejected
// promise makes Vitest report that rejection as a test failure.
vi.mock("@/lib/gemini", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/gemini")>()),
  generateJson: () => {
    gemini.calls++;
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

import { POST } from "./route";

let ip = 0;
function request() {
  return new Request("http://localhost/api/suggest-questions", {
    method: "POST",
    headers: { "content-type": "application/json", "x-real-ip": `10.0.1.${++ip}` },
    body: JSON.stringify({ context: "Feeling stuck at work", language: "en" }),
  });
}

describe("POST /api/suggest-questions", () => {
  beforeEach(() => {
    gemini.calls = 0;
  });

  it("returns 503 busy with Retry-After on a quota error", async () => {
    rejectWith(
      Object.assign(new Error('{"error":{"code":429,"status":"RESOURCE_EXHAUSTED"}}'), { status: 429 })
    );
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(response.headers.get("Retry-After")).toBe("60");
    expect(await response.json()).toEqual({ error: "busy" });
  });

  it("returns suggestions on success", async () => {
    resolveWith({ questions: ["a?", "b?", "c?"] });
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ questions: ["a?", "b?", "c?"] });
  });
});

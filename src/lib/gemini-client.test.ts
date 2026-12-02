import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const genai = vi.hoisted(() => ({
  options: [] as unknown[],
  generateContent: vi.fn(),
}));

vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    models = { generateContent: genai.generateContent };
    constructor(options: unknown) {
      genai.options.push(options);
    }
  },
}));

async function loadGemini() {
  vi.resetModules();
  return import("./gemini");
}

const call = { prompt: "p", systemInstruction: "s", temperature: 0.5 };

describe("generateJson", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.useFakeTimers();
    vi.setSystemTime(0);
    genai.options.length = 0;
    genai.generateContent.mockReset();
    genai.generateContent.mockResolvedValue({ text: '{"ok":true}' });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("creates the client with a request timeout", async () => {
    const { generateJson, GEMINI_TIMEOUT_MS } = await loadGemini();
    await expect(generateJson(call)).resolves.toEqual({ ok: true });
    expect(genai.options[0]).toMatchObject({ httpOptions: { timeout: GEMINI_TIMEOUT_MS } });
    expect(GEMINI_TIMEOUT_MS).toBe(15_000);
  });

  it("surfaces a timeout as an ordinary failure, not a quota error", async () => {
    const { generateJson, isQuotaError } = await loadGemini();
    const abort = new DOMException("This operation was aborted", "AbortError");
    genai.generateContent.mockRejectedValue(abort);
    const err = await generateJson(call).catch((e: unknown) => e);
    expect(err).toBe(abort);
    expect(isQuotaError(err)).toBe(false);
  });

  it("stops calling the model once the per-minute budget is spent", async () => {
    const { generateJson, GeminiBusyError, GEMINI_CALLS_PER_MINUTE } = await loadGemini();
    for (let i = 0; i < GEMINI_CALLS_PER_MINUTE; i++) await generateJson(call);

    const err = await generateJson(call).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(GeminiBusyError);
    expect((err as InstanceType<typeof GeminiBusyError>).retryAfterSeconds).toBe(60);
    expect(genai.generateContent).toHaveBeenCalledTimes(GEMINI_CALLS_PER_MINUTE);

    vi.setSystemTime(60_000);
    await expect(generateJson(call)).resolves.toEqual({ ok: true });
  });

  it("stops calling the model once the daily budget is spent", async () => {
    const { generateJson, GeminiBusyError, GEMINI_CALLS_PER_MINUTE, GEMINI_CALLS_PER_DAY } =
      await loadGemini();
    for (let i = 0; i < GEMINI_CALLS_PER_DAY; i++) {
      vi.setSystemTime(Math.floor(i / GEMINI_CALLS_PER_MINUTE) * 60_000);
      await generateJson(call);
    }
    vi.setSystemTime(12 * 60 * 60_000);
    await expect(generateJson(call)).rejects.toBeInstanceOf(GeminiBusyError);
    expect(genai.generateContent).toHaveBeenCalledTimes(GEMINI_CALLS_PER_DAY);
  });
});

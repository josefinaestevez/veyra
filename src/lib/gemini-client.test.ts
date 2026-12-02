import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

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

const call = { prompt: "p", systemInstruction: "s", temperature: 0.5, schema: z.object({ ok: z.boolean() }) };

/** Timeout passed to the nth (0-based) generateContent call. */
function timeoutOf(n: number): unknown {
  return (genai.generateContent.mock.calls[n][0] as { config: { httpOptions: { timeout: number } } }).config
    .httpOptions.timeout;
}

/** Makes the next model call take `ms` of (fake) wall time, then return `text`. */
function slowReply(ms: number, text: string) {
  genai.generateContent.mockImplementationOnce(async () => {
    vi.setSystemTime(Date.now() + ms);
    return { text };
  });
}

describe("generateJson", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.useFakeTimers();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.setSystemTime(0);
    genai.options.length = 0;
    genai.generateContent.mockReset();
    genai.generateContent.mockResolvedValue({ text: '{"ok":true}' });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("creates the client with a request timeout and gives each call its own", async () => {
    const { generateJson, GEMINI_TIMEOUT_MS } = await loadGemini();
    await expect(generateJson(call)).resolves.toEqual({ ok: true });
    expect(genai.options[0]).toMatchObject({ httpOptions: { timeout: GEMINI_TIMEOUT_MS } });
    expect(GEMINI_TIMEOUT_MS).toBe(15_000);
    expect(timeoutOf(0)).toBe(GEMINI_TIMEOUT_MS);
  });

  it("retries once on malformed or off-schema output", async () => {
    const { generateJson } = await loadGemini();
    genai.generateContent
      .mockResolvedValueOnce({ text: "not json" })
      .mockResolvedValueOnce({ text: '{"ok":"yes"}' });
    await expect(generateJson(call)).rejects.toBeInstanceOf(z.ZodError);
    expect(genai.generateContent).toHaveBeenCalledTimes(2);

    genai.generateContent.mockClear();
    genai.generateContent.mockResolvedValueOnce({ text: "not json" });
    await expect(generateJson(call)).resolves.toEqual({ ok: true });
    expect(genai.generateContent).toHaveBeenCalledTimes(2);
  });

  it("gives the retry only the time left before the shared deadline", async () => {
    const { generateJson, GEMINI_DEADLINE_MS } = await loadGemini();
    expect(GEMINI_DEADLINE_MS).toBe(18_000);
    slowReply(10_000, "not json");
    await expect(generateJson(call)).resolves.toEqual({ ok: true });
    expect(timeoutOf(1)).toBe(GEMINI_DEADLINE_MS - 10_000);
  });

  it("skips the retry when the deadline is nearly spent", async () => {
    const { generateJson } = await loadGemini();
    slowReply(17_500, "not json");
    await expect(generateJson(call)).rejects.toBeInstanceOf(SyntaxError);
    expect(genai.generateContent).toHaveBeenCalledTimes(1);
  });

  it("does not retry bad output when less than MIN_ATTEMPT_MS is left", async () => {
    const { generateJson, GEMINI_DEADLINE_MS, MIN_ATTEMPT_MS } = await loadGemini();
    expect(MIN_ATTEMPT_MS).toBe(5_000);
    slowReply(GEMINI_DEADLINE_MS - MIN_ATTEMPT_MS + 1, "not json");
    await expect(generateJson(call)).rejects.toBeInstanceOf(SyntaxError);
    expect(genai.generateContent).toHaveBeenCalledTimes(1);
  });

  const overloaded = Object.assign(
    new Error(
      '{"error":{"code":503,"message":"This model is currently experiencing high demand.","status":"UNAVAILABLE"}}'
    ),
    { status: 503 }
  );

  it("retries a transient error once after a short pause", async () => {
    const { generateJson, TRANSIENT_RETRY_DELAY_MS } = await loadGemini();
    genai.generateContent.mockRejectedValueOnce(overloaded);
    const result = generateJson(call);
    await vi.advanceTimersByTimeAsync(TRANSIENT_RETRY_DELAY_MS - 1);
    expect(genai.generateContent).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    await expect(result).resolves.toEqual({ ok: true });
    expect(genai.generateContent).toHaveBeenCalledTimes(2);
  });

  it("gives up after one transient retry and surfaces the transient error", async () => {
    const { generateJson, isTransientError } = await loadGemini();
    genai.generateContent.mockRejectedValue(overloaded);
    const result = generateJson(call).catch((e: unknown) => e);
    await vi.runAllTimersAsync();
    const err = await result;
    expect(err).toBe(overloaded);
    expect(isTransientError(err)).toBe(true);
    expect(genai.generateContent).toHaveBeenCalledTimes(2);
  });

  it("skips the transient retry when the deadline is nearly spent", async () => {
    const { generateJson } = await loadGemini();
    genai.generateContent.mockImplementationOnce(async () => {
      vi.setSystemTime(Date.now() + 16_500);
      throw overloaded;
    });
    await expect(generateJson(call)).rejects.toBe(overloaded);
    expect(genai.generateContent).toHaveBeenCalledTimes(1);
  });

  it("counts the pause toward MIN_ATTEMPT_MS before a transient retry", async () => {
    const { generateJson, GEMINI_DEADLINE_MS, MIN_ATTEMPT_MS, TRANSIENT_RETRY_DELAY_MS } = await loadGemini();
    genai.generateContent.mockImplementationOnce(async () => {
      vi.setSystemTime(Date.now() + GEMINI_DEADLINE_MS - MIN_ATTEMPT_MS - TRANSIENT_RETRY_DELAY_MS + 1);
      throw overloaded;
    });
    await expect(generateJson(call)).rejects.toBe(overloaded);
    expect(genai.generateContent).toHaveBeenCalledTimes(1);
  });

  it("shares one retry between a transient error and bad output (at most 2 calls)", async () => {
    const { generateJson, MAX_RETRIES } = await loadGemini();
    expect(MAX_RETRIES).toBe(1);
    genai.generateContent.mockRejectedValueOnce(overloaded).mockResolvedValueOnce({ text: "not json" });
    const result = generateJson(call).catch((e: unknown) => e);
    await vi.runAllTimersAsync();
    expect(await result).toBeInstanceOf(SyntaxError);
    expect(genai.generateContent).toHaveBeenCalledTimes(2);
  });

  it("shares one retry between bad output and a transient error (at most 2 calls)", async () => {
    const { generateJson } = await loadGemini();
    genai.generateContent.mockResolvedValueOnce({ text: "not json" }).mockRejectedValueOnce(overloaded);
    const result = generateJson(call).catch((e: unknown) => e);
    await vi.runAllTimersAsync();
    expect(await result).toBe(overloaded);
    expect(genai.generateContent).toHaveBeenCalledTimes(2);
  });

  it("subtracts the pause from the retry's timeout", async () => {
    const { generateJson, GEMINI_DEADLINE_MS, TRANSIENT_RETRY_DELAY_MS } = await loadGemini();
    genai.generateContent.mockImplementationOnce(async () => {
      vi.setSystemTime(Date.now() + 5_000);
      throw overloaded;
    });
    const result = generateJson(call);
    await vi.runAllTimersAsync();
    await expect(result).resolves.toEqual({ ok: true });
    expect(timeoutOf(1)).toBe(GEMINI_DEADLINE_MS - 5_000 - TRANSIENT_RETRY_DELAY_MS);
  });

  it("never retries a quota error", async () => {
    const { generateJson } = await loadGemini();
    const quota = Object.assign(new Error('{"error":{"code":429,"status":"RESOURCE_EXHAUSTED"}}'), { status: 429 });
    genai.generateContent.mockRejectedValue(quota);
    await expect(generateJson(call)).rejects.toBe(quota);
    expect(genai.generateContent).toHaveBeenCalledTimes(1);
  });

  it("surfaces a timeout as an ordinary failure, not a quota error", async () => {
    const { generateJson, isQuotaError } = await loadGemini();
    const abort = new DOMException("This operation was aborted", "AbortError");
    genai.generateContent.mockRejectedValue(abort);
    const err = await generateJson(call).catch((e: unknown) => e);
    expect(err).toBe(abort);
    expect(isQuotaError(err)).toBe(false);
    expect(genai.generateContent).toHaveBeenCalledTimes(1);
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

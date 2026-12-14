import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeSupabase, resetFakeSupabase } from "@/test/supabase-query-fake";

vi.mock("@/lib/supabase/server", async () => {
  const { fakeSupabase } = await import("@/test/supabase-query-fake");
  return { createClient: async () => fakeSupabase.client };
});

import { GET } from "./route";
import { RHYTHM_LOOKBACK_DAYS, RHYTHM_MAX_TIMES } from "@/lib/practice-rhythm";

const USER = { id: "11111111-1111-4111-8111-111111111111", email_confirmed_at: "2026-01-01T00:00:00Z" };
const NOW = new Date("2026-12-12T09:00:00Z");

beforeEach(() => {
  resetFakeSupabase();
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const callsAfter = (table: string) => {
  const start = fakeSupabase.calls.findIndex((call) => call.method === "from" && call.args[0] === table);
  const end = fakeSupabase.calls.findIndex((call, i) => i > start && call.method === "from");
  return fakeSupabase.calls.slice(start + 1, end === -1 ? undefined : end);
};

describe("GET /api/practice", () => {
  it("returns 401 when signed out, without touching the database", async () => {
    const response = await GET();
    expect(response.status).toBe(401);
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns 401 for an account whose email isn't confirmed (#224)", async () => {
    fakeSupabase.user = { id: USER.id };
    expect((await GET()).status).toBe(401);
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns 503, not 401, when Supabase Auth can't answer (#255)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fakeSupabase.authError = { name: "AuthRetryableFetchError", status: 500, message: "Auth is down" };
    const response = await GET();
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "Auth unavailable" });
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns the times of the reader's done lessons and saved readings, leaving out ids that aren't lessons", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.resultsByTable = {
      lesson_progress: {
        data: [
          { lesson_id: "what-tarot-is", completed_at: "2026-12-10T08:00:00Z" },
          { lesson_id: "removed-lesson", completed_at: "2026-12-11T08:00:00Z" },
        ],
        error: null,
      },
      readings: { data: [{ created_at: "2026-12-01T20:00:00Z" }, { created_at: "2026-11-20T10:00:00Z" }], error: null },
    };
    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      times: ["2026-12-10T08:00:00Z", "2026-12-01T20:00:00Z", "2026-11-20T10:00:00Z"],
    });
  });

  it("asks only for the reader's own rows, over the last five weeks, bounded", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: [], error: null };
    await GET();

    const since = new Date(NOW.getTime() - RHYTHM_LOOKBACK_DAYS * 86_400_000).toISOString();
    for (const [table, column, selected] of [
      ["lesson_progress", "completed_at", "lesson_id, completed_at"],
      ["readings", "created_at", "created_at"],
    ]) {
      const calls = callsAfter(table);
      expect(calls).toContainEqual({ method: "select", args: [selected] });
      expect(calls).toContainEqual({ method: "eq", args: ["user_id", USER.id] });
      expect(calls).toContainEqual({ method: "gte", args: [column, since] });
      expect(calls).toContainEqual({ method: "limit", args: [RHYTHM_MAX_TIMES] });
    }
  });

  it("returns an empty list with no practice", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: [], error: null };
    expect(await (await GET()).json()).toEqual({ times: [] });
  });

  it("returns 500 when either query fails", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.resultsByTable = {
      lesson_progress: { data: [], error: null },
      readings: { data: null, error: { code: "XX000", message: "boom" } },
    };
    expect((await GET()).status).toBe(500);
  });
});

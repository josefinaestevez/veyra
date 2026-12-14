import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeSupabase, resetFakeSupabase } from "@/test/supabase-query-fake";

vi.mock("@/lib/supabase/server", async () => {
  const { fakeSupabase } = await import("@/test/supabase-query-fake");
  return { createClient: async () => fakeSupabase.client };
});

import { GET } from "./route";

const USER = { id: "11111111-1111-4111-8111-111111111111", email_confirmed_at: "2026-01-01T00:00:00Z" };

beforeEach(() => {
  resetFakeSupabase();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/lesson-progress", () => {
  it("returns 401 when signed out, without touching the database", async () => {
    const response = await GET();
    expect(response.status).toBe(401);
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns 401 for an account whose email isn't confirmed (#224)", async () => {
    fakeSupabase.user = { id: USER.id };
    const response = await GET();
    expect(response.status).toBe(401);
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

  it("lists the reader's done lessons in lesson order, leaving out ones that no longer exist", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = {
      data: [{ lesson_id: "reading-one-card" }, { lesson_id: "removed-lesson" }, { lesson_id: "what-tarot-is" }],
      error: null,
    };
    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ done: ["what-tarot-is", "reading-one-card"] });
    expect(fakeSupabase.calls.find((entry) => entry.method === "eq")?.args).toEqual(["user_id", USER.id]);
  });

  it("returns an empty list when nothing is marked", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: [], error: null };
    expect(await (await GET()).json()).toEqual({ done: [] });
  });

  it("returns 500 when the database fails", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: null, error: { code: "XX000", message: "boom" } };
    expect((await GET()).status).toBe(500);
  });
});

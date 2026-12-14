import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeSupabase, resetFakeSupabase } from "@/test/supabase-query-fake";

vi.mock("@/lib/supabase/server", async () => {
  const { fakeSupabase } = await import("@/test/supabase-query-fake");
  return { createClient: async () => fakeSupabase.client };
});

import { DELETE, PUT } from "./route";

const USER = { id: "11111111-1111-4111-8111-111111111111", email_confirmed_at: "2026-01-01T00:00:00Z" };

function call(handler: typeof PUT, lesson: string) {
  return handler(new Request(`http://localhost/api/lesson-progress/${lesson}`, { method: "PUT" }), {
    params: Promise.resolve({ lesson }),
  });
}

function calls(method: string) {
  return fakeSupabase.calls.filter((entry) => entry.method === method);
}

beforeEach(() => {
  resetFakeSupabase();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe.each([
  ["PUT", PUT],
  ["DELETE", DELETE],
])("%s /api/lesson-progress/[lesson]", (_name, handler) => {
  it("returns 401 when signed out, without touching the database", async () => {
    const response = await call(handler, "what-tarot-is");
    expect(response.status).toBe(401);
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns 401 for an account whose email isn't confirmed (#224)", async () => {
    fakeSupabase.user = { id: USER.id };
    const response = await call(handler, "what-tarot-is");
    expect(response.status).toBe(401);
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns 503, not 401, when Supabase Auth can't answer (#255)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fakeSupabase.authError = { name: "AuthRetryableFetchError", status: 500, message: "Auth is down" };
    const response = await call(handler, "what-tarot-is");
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "Auth unavailable" });
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns 404 for a lesson that doesn't exist, without touching the database", async () => {
    fakeSupabase.user = USER;
    const response = await call(handler, "no-such-lesson");
    expect(response.status).toBe(404);
    expect(calls("from")).toEqual([]);
  });

  it("returns 500 when the database fails", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: null, error: { code: "XX000", message: "boom" } };
    const response = await call(handler, "what-tarot-is");
    expect(response.status).toBe(500);
  });
});

describe("PUT /api/lesson-progress/[lesson]", () => {
  it("marks the lesson for the signed-in reader, ignoring duplicates", async () => {
    fakeSupabase.user = USER;
    const response = await call(PUT, "what-tarot-is");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(calls("from")[0].args).toEqual(["lesson_progress"]);
    expect(calls("upsert")[0].args).toEqual([
      { user_id: USER.id, lesson_id: "what-tarot-is" },
      { onConflict: "user_id,lesson_id", ignoreDuplicates: true },
    ]);
  });

  it("returns 409 when the reader has marked as many lessons as the database allows", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: null, error: { code: "PT409", message: "Too many lessons marked as done" } };
    const response = await call(PUT, "what-tarot-is");

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "progress_full" });
  });
});

describe("DELETE /api/lesson-progress/[lesson]", () => {
  it("unmarks the lesson for the signed-in reader", async () => {
    fakeSupabase.user = USER;
    const response = await call(DELETE, "reading-one-card");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(calls("from")[0].args).toEqual(["lesson_progress"]);
    expect(calls("delete")).toHaveLength(1);
    expect(calls("eq").map((entry) => entry.args)).toEqual([
      ["user_id", USER.id],
      ["lesson_id", "reading-one-card"],
    ]);
  });
});

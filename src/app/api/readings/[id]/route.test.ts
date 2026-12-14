import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeSupabase, resetFakeSupabase } from "@/test/supabase-query-fake";

vi.mock("@/lib/supabase/server", async () => {
  const { fakeSupabase } = await import("@/test/supabase-query-fake");
  return { createClient: async () => fakeSupabase.client };
});

import { DELETE } from "./route";

const USER = { id: "11111111-1111-4111-8111-111111111111", email_confirmed_at: "2026-01-01T00:00:00Z" };
const READING_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

function remove(id: string) {
  return DELETE(new Request(`http://localhost/api/readings/${id}`, { method: "DELETE" }), {
    params: Promise.resolve({ id }),
  });
}

function calls(method: string) {
  return fakeSupabase.calls.filter((call) => call.method === method);
}

beforeEach(() => {
  resetFakeSupabase();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("DELETE /api/readings/[id]", () => {
  it("returns 401 when signed out, without touching the database", async () => {
    const response = await remove(READING_ID);
    expect(response.status).toBe(401);
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns 401 for an account whose email isn't confirmed (#224)", async () => {
    fakeSupabase.user = { id: USER.id };
    const response = await remove(READING_ID);
    expect(response.status).toBe(401);
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns 503, not 401, when Supabase Auth can't answer (#255)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fakeSupabase.authError = { name: "AuthRetryableFetchError", status: 500, message: "Auth is down" };
    const response = await remove(READING_ID);
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "Auth unavailable" });
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns 401 when signed out even for a malformed id", async () => {
    const response = await remove("not-a-uuid");
    expect(response.status).toBe(401);
  });

  it("deletes the signed-in user's reading and returns ok", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: [{ id: READING_ID }], error: null };

    const response = await remove(READING_ID);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(calls("from")[0].args).toEqual(["readings"]);
    expect(calls("delete")).toHaveLength(1);
    expect(calls("eq").map((call) => call.args)).toEqual([
      ["id", READING_ID],
      ["user_id", USER.id],
    ]);
    expect(calls("select")[0].args).toEqual(["id"]);
  });

  it("returns 404 when no row was deleted (missing, or another user's reading)", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: [], error: null };

    const response = await remove(READING_ID);

    expect(response.status).toBe(404);
    expect(await response.json()).not.toHaveProperty("ok");
  });

  it("accepts canonical uuids without RFC version and variant bits", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: [{ id: "x" }], error: null };

    const response = await remove("aaaaaaaa-0000-0000-0000-000000000001");

    expect(response.status).toBe(200);
  });

  it("returns 404 for a malformed id without querying the database", async () => {
    fakeSupabase.user = USER;

    const response = await remove("not-a-uuid");

    expect(response.status).toBe(404);
    expect(calls("delete")).toEqual([]);
  });

  it("returns 500 on a database error, without leaking it", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: null, error: { message: "secret db detail" } };

    const response = await remove(READING_ID);

    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain("secret");
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeSupabase, resetFakeSupabase } from "@/test/supabase-query-fake";

vi.mock("@/lib/supabase/server", async () => {
  const { fakeSupabase } = await import("@/test/supabase-query-fake");
  return { createClient: async () => fakeSupabase.client };
});

import { JOURNAL_LIST_COLUMNS, JOURNAL_PAGE_SIZE } from "@/lib/journal";
import { GET, POST } from "./route";

// A new account per test, so the save limiter's window never carries over.
let USER: { id: string; email_confirmed_at: string };

const reading = {
  title: "t",
  summary: "s",
  position_labels: ["Past", "Present", "Future"],
  interpretations: [0, 1, 2].map((i) => ({ short: `a${i}`, long: `b${i}` })),
  reflection_questions: ["q?"],
  actions: ["a"],
  closing: "c",
};

function post(body: unknown) {
  return new Request("http://localhost/api/readings", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function calls(method: string) {
  return fakeSupabase.calls.filter((call) => call.method === method);
}

beforeEach(() => {
  USER = { id: crypto.randomUUID(), email_confirmed_at: "2026-01-01T00:00:00Z" };
  resetFakeSupabase();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("POST /api/readings", () => {
  const cardIds = ["the-fool", "the-magician", "the-high-priestess"];
  const validBody = { cardIds, intention: "  What now?  ", reading };

  it("returns 401 when signed out, without touching the database", async () => {
    const response = await POST(post(validBody));
    expect(response.status).toBe(401);
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns 401 for an account whose email isn't confirmed (#224)", async () => {
    fakeSupabase.user = { id: USER.id };
    const response = await POST(post(validBody));
    expect(response.status).toBe(401);
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns 503, not 401, when Supabase Auth can't answer (#255)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fakeSupabase.authError = { name: "AuthRetryableFetchError", status: 500, message: "Auth is down" };
    const response = await POST(post(validBody));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "Auth unavailable" });
    expect(fakeSupabase.calls).toEqual([]);
  });

  it.each([
    ["malformed JSON", "{not json"],
    ["a missing reading", { cardIds, intention: null }],
    ["two cards", { cardIds: ["the-fool", "the-magician"], intention: null, reading }],
    ["an unknown card id", { cardIds: ["the-fool", "the-magician", "not-a-card"], intention: null, reading }],
    ["duplicate card ids", { cardIds: ["the-fool", "the-fool", "the-magician"], intention: null, reading }],
    ["an intention that is too long", { cardIds, intention: "x".repeat(501), reading }],
  ])("returns 400 for %s", async (_label, body) => {
    fakeSupabase.user = USER;
    const response = await POST(post(body));
    expect(response.status).toBe(400);
    expect(calls("insert")).toEqual([]);
  });

  it("saves the reading for the signed-in user and returns its id", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: { id: "new-id" }, error: null };

    const response = await POST(post(validBody));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: "new-id" });
    expect(calls("from")).toEqual([{ method: "from", args: ["readings"] }]);
    const [insert] = calls("insert");
    expect(insert.args[0]).toMatchObject({
      user_id: USER.id,
      intention: "What now?",
      reading: { title: "t", interpretations: reading.interpretations },
    });
    expect((insert.args[0] as { drawn_cards: unknown[] }).drawn_cards).toHaveLength(3);
  });

  it("ignores a user_id in the body and saves as the signed-in user", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: { id: "new-id" }, error: null };

    await POST(post({ ...validBody, user_id: "22222222-2222-4222-8222-222222222222" }));

    expect(calls("insert")[0].args[0]).toMatchObject({ user_id: USER.id });
  });

  it("returns 500 on a database error, without leaking it", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: null, error: { message: "secret db detail" } };

    const response = await POST(post(validBody));

    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain("secret");
  });

  it("returns 429 when the database's hourly save limit is reached", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: null, error: { code: "PT429", message: "Too many readings saved in the last hour" } };

    const response = await POST(post(validBody));

    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ error: "save_limit" });
    expect(console.error).not.toHaveBeenCalled();
  });

  it("returns 409 when the reader's journal is full", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: null, error: { code: "PT409", message: "The journal is full" } };

    const response = await POST(post(validBody));

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "journal_full" });
    expect(console.error).not.toHaveBeenCalled();
  });
});

describe("POST /api/readings rate limit", () => {
  it("returns 429 after 10 saves in a minute, per account", async () => {
    fakeSupabase.user = USER;
    for (let i = 0; i < 10; i++) expect((await POST(post("{bad"))).status).toBe(400);

    const response = await POST(post("{bad"));
    expect(response.status).toBe(429);
    expect(Number(response.headers.get("Retry-After"))).toBeGreaterThan(0);

    fakeSupabase.user = { ...USER, id: crypto.randomUUID() };
    expect((await POST(post("{bad"))).status).toBe(400);
  });
});

function get(query = "") {
  return GET(new Request(`http://localhost/api/readings${query}`));
}

describe("GET /api/readings", () => {
  it("returns 401 when signed out, without touching the database", async () => {
    const response = await get();
    expect(response.status).toBe(401);
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns 503, not 401, when Supabase Auth can't answer (#255)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fakeSupabase.authError = { name: "AuthRetryableFetchError", status: 500, message: "Auth is down" };
    const response = await get();
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "Auth unavailable" });
    expect(fakeSupabase.calls).toEqual([]);
  });

  it("returns the first page of entries, newest first, without the long texts", async () => {
    fakeSupabase.user = USER;
    const rows = ["r1", "r2"].map((id) => ({
      id,
      created_at: "2026-12-01",
      intention: null,
      drawn_cards: [],
      title: "t",
    }));
    fakeSupabase.result = { data: rows, error: null };

    const response = await get();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ entries: rows });
    expect(calls("from")[0].args).toEqual(["readings"]);
    expect(calls("select")[0].args).toEqual([JOURNAL_LIST_COLUMNS]);
    expect(calls("order").map((call) => call.args)).toEqual([
      ["created_at", { ascending: false }],
      ["id", { ascending: false }],
    ]);
    expect(calls("range")[0].args).toEqual([0, JOURNAL_PAGE_SIZE - 1]);
  });

  it("starts the page at the requested offset", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: [], error: null };

    await get("?offset=40");

    expect(calls("range")[0].args).toEqual([40, 40 + JOURNAL_PAGE_SIZE - 1]);
  });

  it.each(["-1", "abc", "1.5", "9999999"])("returns 400 for the offset %s", async (offset) => {
    fakeSupabase.user = USER;
    const response = await get(`?offset=${offset}`);
    expect(response.status).toBe(400);
    expect(calls("select")).toEqual([]);
  });

  it("returns 500 on a database error, without leaking it", async () => {
    fakeSupabase.user = USER;
    fakeSupabase.result = { data: null, error: { message: "secret db detail" } };

    const response = await get();

    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain("secret");
  });
});

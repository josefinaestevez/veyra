import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeSupabase, resetFakeSupabase } from "@/test/supabase-query-fake";

const admin = vi.hoisted(() => ({
  configured: true,
  deleted: [] as string[],
  error: null as { message: string } | null,
}));

vi.mock("@/lib/supabase/server", async () => {
  const { fakeSupabase } = await import("@/test/supabase-query-fake");
  return { createClient: async () => fakeSupabase.client };
});

// The Auth admin API, faked: never reaches Supabase.
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () =>
    admin.configured
      ? {
          auth: {
            admin: {
              deleteUser: async (id: string) => {
                if (!admin.error) admin.deleted.push(id);
                return { data: {}, error: admin.error };
              },
            },
          },
        }
      : null,
}));

import { DELETE } from "./route";

const USER = { id: "11111111-1111-4111-8111-111111111111", email_confirmed_at: "2026-01-01T00:00:00Z" };

// The route's rate limiter lives in module scope, so every test gets its own IP.
let ipCounter = 0;
function nextIp() {
  return `10.0.45.${++ipCounter}`;
}

function remove({ ip = nextIp(), site = "same-origin" }: { ip?: string; site?: string } = {}) {
  return DELETE(
    new Request("http://localhost/api/account", {
      method: "DELETE",
      headers: { "x-real-ip": ip, "sec-fetch-site": site },
    })
  );
}

beforeEach(() => {
  resetFakeSupabase();
  admin.configured = true;
  admin.deleted = [];
  admin.error = null;
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("DELETE /api/account", () => {
  it("deletes the signed-in user and returns ok", async () => {
    fakeSupabase.user = USER;
    const response = await remove();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(admin.deleted).toEqual([USER.id]);
  });

  it("returns 401 when signed out, deleting nothing", async () => {
    const response = await remove();
    expect(response.status).toBe(401);
    expect(admin.deleted).toEqual([]);
  });

  it("returns 401 for an account whose email isn't confirmed (#224)", async () => {
    fakeSupabase.user = { id: USER.id };
    const response = await remove();
    expect(response.status).toBe(401);
    expect(admin.deleted).toEqual([]);
  });

  it("returns 503, not 401, when Supabase Auth can't answer (#255)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fakeSupabase.authError = { name: "AuthRetryableFetchError", status: 500, message: "Auth is down" };
    const response = await remove();
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "Auth unavailable" });
    expect(admin.deleted).toEqual([]);
  });

  it("returns 403 for a request from another site, before reading the session", async () => {
    fakeSupabase.user = USER;
    const response = await remove({ site: "cross-site" });
    expect(response.status).toBe(403);
    expect(admin.deleted).toEqual([]);
  });

  it("returns 503 without the secret key, deleting nothing", async () => {
    fakeSupabase.user = USER;
    admin.configured = false;
    const response = await remove();
    expect(response.status).toBe(503);
    expect(admin.deleted).toEqual([]);
  });

  it("returns 500 when Supabase refuses the delete", async () => {
    fakeSupabase.user = USER;
    admin.error = { message: "boom" };
    const response = await remove();
    expect(response.status).toBe(500);
    expect(await response.json()).not.toHaveProperty("ok");
  });

  it("doesn't count signed-out requests against the IP's budget", async () => {
    const ip = nextIp();
    for (let i = 0; i < 6; i++) expect((await remove({ ip })).status).toBe(401);
    fakeSupabase.user = USER;
    expect((await remove({ ip })).status).toBe(200);
  });

  it("limits each IP to 5 tries in 10 minutes", async () => {
    fakeSupabase.user = USER;
    admin.error = { message: "boom" };
    const ip = nextIp();
    for (let i = 0; i < 5; i++) expect((await remove({ ip })).status).toBe(500);
    const limited = await remove({ ip });
    expect(limited.status).toBe(429);
    expect(limited.headers.get("Retry-After")).toBeTruthy();
  });
});

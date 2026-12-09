/**
 * A minimal in-memory stand-in for the server Supabase client, for route tests.
 *
 * `from(table)` returns a chainable query builder that records every call
 * (`insert`, `select`, `eq`, ...) and resolves to `result` when awaited.
 */
export interface FakeSupabase {
  user: { id: string } | null;
  result: { data: unknown; error: unknown };
  calls: { method: string; args: unknown[] }[];
  client: {
    auth: { getUser: () => Promise<{ data: { user: { id: string } | null } }> };
    from: (table: string) => unknown;
  };
}

const QUERY_METHODS = ["insert", "upsert", "select", "delete", "update", "eq", "order", "range", "single"];

export function createFakeSupabase(): FakeSupabase {
  const fake: FakeSupabase = {
    user: null,
    result: { data: null, error: null },
    calls: [],
    client: {
      auth: { getUser: async () => ({ data: { user: fake.user } }) },
      from(table: string) {
        fake.calls.push({ method: "from", args: [table] });
        const builder: Record<string, unknown> = {
          then(resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) {
            return Promise.resolve(fake.result).then(resolve, reject);
          },
        };
        for (const method of QUERY_METHODS) {
          builder[method] = (...args: unknown[]) => {
            fake.calls.push({ method, args });
            return builder;
          };
        }
        return builder;
      },
    },
  };
  return fake;
}

/**
 * Shared instance for `vi.mock("@/lib/supabase/server", ...)` factories:
 * the mock and the test import the same module, so they see the same fake.
 */
export const fakeSupabase = createFakeSupabase();

/** Resets the fake to a signed-out user, an empty result and no recorded calls. */
export function resetFakeSupabase(fake: FakeSupabase = fakeSupabase) {
  fake.user = null;
  fake.result = { data: null, error: null };
  fake.calls = [];
}

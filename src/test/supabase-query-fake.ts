/**
 * A minimal in-memory stand-in for the server Supabase client, for route tests.
 *
 * `from(table)` returns a chainable query builder that records every call
 * (`insert`, `select`, `eq`, ...) and resolves to `resultsByTable[table]`, or else `result`, when awaited.
 */
/** `email_confirmed_at` unset is an account whose email isn't confirmed (#224). */
export interface FakeUser {
  id: string;
  email_confirmed_at?: string | null;
}

export interface FakeSupabase {
  user: FakeUser | null;
  /** What getUser() reports as its error: set one with a status of 500 for an Auth outage. */
  authError: { name?: string; status?: number; message: string } | null;
  result: { data: unknown; error: unknown };
  /** A result for one table, in place of `result`, for routes that query more than one. */
  resultsByTable: Record<string, { data: unknown; error: unknown }>;
  calls: { method: string; args: unknown[] }[];
  client: {
    auth: { getUser: () => Promise<{ data: { user: FakeUser | null }; error: FakeSupabase["authError"] }> };
    from: (table: string) => unknown;
  };
}

const QUERY_METHODS = [
  "insert",
  "upsert",
  "select",
  "delete",
  "update",
  "eq",
  "order",
  "range",
  "single",
  "gte",
  "limit",
];

export function createFakeSupabase(): FakeSupabase {
  const fake: FakeSupabase = {
    user: null,
    authError: null,
    result: { data: null, error: null },
    resultsByTable: {},
    calls: [],
    client: {
      auth: { getUser: async () => ({ data: { user: fake.user }, error: fake.authError }) },
      from(table: string) {
        fake.calls.push({ method: "from", args: [table] });
        const builder: Record<string, unknown> = {
          then(resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) {
            return Promise.resolve(fake.resultsByTable[table] ?? fake.result).then(resolve, reject);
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
  fake.authError = null;
  fake.result = { data: null, error: null };
  fake.resultsByTable = {};
  fake.calls = [];
}

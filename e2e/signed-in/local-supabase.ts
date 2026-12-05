import { execFileSync } from "node:child_process";

/** URL and keys of the local Supabase stack the signed-in suite runs against. */
export interface LocalSupabase {
  url: string;
  anonKey: string;
  serviceRoleKey: string;
  /** The local mail catcher (Mailpit), where Auth's emails end up. */
  mailUrl: string;
}

let cached: LocalSupabase | undefined;

function assertLocal(url: string, what: string) {
  const { hostname } = new URL(url);
  if (hostname !== "127.0.0.1" && hostname !== "localhost") {
    throw new Error(`The signed-in e2e suite only runs against a local Supabase, not ${what} at ${url}.`);
  }
}

/**
 * Reads the local stack's URL, keys and mail catcher from `supabase status -o
 * env`, unless E2E_SUPABASE_URL, E2E_SUPABASE_ANON_KEY,
 * E2E_SUPABASE_SERVICE_ROLE_KEY and E2E_SUPABASE_MAIL_URL are all set. Refuses
 * any URL that isn't on this machine, so the suite can never create users in
 * (or delete readings from) the hosted project.
 */
export function localSupabase(): LocalSupabase {
  if (cached) return cached;

  let {
    E2E_SUPABASE_URL: url,
    E2E_SUPABASE_ANON_KEY: anonKey,
    E2E_SUPABASE_SERVICE_ROLE_KEY: serviceRoleKey,
    E2E_SUPABASE_MAIL_URL: mailUrl,
  } = process.env;

  if (!url || !anonKey || !serviceRoleKey || !mailUrl) {
    let output: string;
    try {
      output = execFileSync("npx", ["supabase", "status", "-o", "env"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      });
    } catch (error) {
      throw new Error(
        "The signed-in e2e suite needs a local Supabase. Start it with `npx supabase start` (needs Docker).",
        { cause: error },
      );
    }
    const status = Object.fromEntries(
      [...output.matchAll(/^([A-Z_]+)="?([^"\n]*)"?$/gm)].map(([, key, value]) => [key, value]),
    );
    url = status.API_URL;
    anonKey = status.ANON_KEY;
    serviceRoleKey = status.SERVICE_ROLE_KEY;
    // Older CLIs call it INBUCKET_URL; both point at the same server.
    mailUrl = status.MAILPIT_URL || status.INBUCKET_URL;
  }

  if (!url || !anonKey || !serviceRoleKey) {
    throw new Error("Could not read the local Supabase URL and keys from `npx supabase status -o env`.");
  }
  if (!mailUrl) {
    throw new Error(
      "The local Supabase has no mail catcher. Start it without `-x mailpit` (see the README).",
    );
  }
  assertLocal(url, "Supabase");
  assertLocal(mailUrl, "the mail catcher");

  cached = { url, anonKey, serviceRoleKey, mailUrl };
  // Workers re-read the config; the env saves them another `supabase status`.
  process.env.E2E_SUPABASE_URL = url;
  process.env.E2E_SUPABASE_ANON_KEY = anonKey;
  process.env.E2E_SUPABASE_SERVICE_ROLE_KEY = serviceRoleKey;
  process.env.E2E_SUPABASE_MAIL_URL = mailUrl;
  return cached;
}

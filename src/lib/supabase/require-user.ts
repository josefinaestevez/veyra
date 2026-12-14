import { NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { sessionState } from "@/lib/supabase/session-state";

/** Error the API routes send with a 503 when Supabase Auth can't say who is signed in. */
export const AUTH_UNAVAILABLE_ERROR = "Auth unavailable";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

/**
 * The signed-in reader of an API request, with the server client that found
 * them, or the response to send instead (#255): a 401 when nobody is signed in
 * (an unconfirmed email counts as signed out, #224), and a 503 when Supabase
 * Auth couldn't answer (offline, 5xx, rate limited). The browser signs the
 * reader out on a 401, so an outage must not answer one. Same rule as the
 * private pages (sessionState, #211).
 */
export async function requireUser(): Promise<
  { supabase: ServerClient; user: User; response?: never } | { response: NextResponse }
> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  const state = sessionState({ user: data.user, error });
  if (state === "signedIn" && data.user) return { supabase, user: data.user };
  if (state === "unknown") console.error("Supabase Auth did not answer:", error);
  return {
    response:
      state === "unknown"
        ? NextResponse.json({ error: AUTH_UNAVAILABLE_ERROR }, { status: 503 })
        : NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
  };
}

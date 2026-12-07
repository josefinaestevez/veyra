import { createBrowserClient } from "@supabase/ssr";
import { requireSupabaseConfig } from "./config";
import { sessionCookieOptions } from "./cookie-options";

export function createClient() {
  const { url, key } = requireSupabaseConfig();
  return createBrowserClient(
    url,
    key,
    // Without `window` (a render on the server) there is no protocol to follow: stay Secure.
    { cookieOptions: sessionCookieOptions(typeof window === "undefined" ? "https:" : window.location.protocol) }
  );
}

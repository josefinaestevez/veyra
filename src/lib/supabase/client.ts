import { createBrowserClient } from "@supabase/ssr";
import { sessionCookieOptions } from "./cookie-options";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    // Without `window` (a render on the server) there is no protocol to follow: stay Secure.
    { cookieOptions: sessionCookieOptions(typeof window === "undefined" ? "https:" : window.location.protocol) }
  );
}

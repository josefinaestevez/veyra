import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { requireSupabaseConfig } from "./config";
import { requestProtocol, sessionCookieOptions } from "./cookie-options";

export async function createClient() {
  const { url, key } = requireSupabaseConfig();
  const cookieStore = await cookies();
  const protocol = requestProtocol(await headers(), "http:");

  return createServerClient(
    url,
    key,
    {
      cookieOptions: sessionCookieOptions(protocol),
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // setAll called from a Server Component — cookies will be set by the proxy
          }
        },
      },
    }
  );
}

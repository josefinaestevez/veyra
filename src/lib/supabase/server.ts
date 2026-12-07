import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { sessionCookieOptions } from "./cookie-options";

export async function createClient() {
  const cookieStore = await cookies();
  // The protocol the browser used, as the proxy in front reports it (Vercel sets it).
  const protocol = `${(await headers()).get("x-forwarded-proto")?.split(",")[0].trim() ?? "http"}:`;

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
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

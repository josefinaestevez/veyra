import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { requestProtocol, sessionCookieOptions } from "@/lib/supabase/cookie-options";

let warnedMissingConfig = false;

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  // Without Supabase settings (a preview without the variables) there is no
  // session to refresh: pass the request through and warn once, instead of
  // failing every matched route.
  const supabaseConfig = getSupabaseConfig();
  if (!supabaseConfig) {
    if (!warnedMissingConfig) {
      warnedMissingConfig = true;
      console.warn("Supabase is not configured: skipping the session refresh (see .env.example).");
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseConfig.url, supabaseConfig.key, {
    cookieOptions: sessionCookieOptions(requestProtocol(request.headers, request.nextUrl.protocol)),
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options));
      },
    },
  });

  // Refresh session — do not add any logic between createServerClient and getUser
  await supabase.auth.getUser();

  return supabaseResponse;
}

// Only the routes that read the session on the server need the refresh: the
// journal pages, the auth pages (reset-password) and /api/readings. The auth
// callback sets its own cookies when it exchanges the code. Public pages and
// /api/reading, /api/feedback never read the session, so they skip the Supabase
// round trip (#89). The browser client refreshes its own session either way.
export const config = {
  matcher: ["/journal/:path*", "/auth/:path*", "/api/readings/:path*"],
};

import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { requestProtocol, sessionCookieOptions } from "@/lib/supabase/cookie-options";

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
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
    }
  );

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

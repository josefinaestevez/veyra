import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { contentSecurityPolicy, createNonce } from "@/lib/csp";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { requestProtocol, sessionCookieOptions } from "@/lib/supabase/cookie-options";

/**
 * Two jobs:
 * - Pages get a Content-Security-Policy with a fresh nonce (#135). Next.js reads
 *   the policy from the request headers and puts the nonce on its scripts, so
 *   it is set on the request as well as on the response.
 * - Routes that read the session on the server get it refreshed, since Server
 *   Components can't set cookies.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const protocol = requestProtocol(request.headers, request.nextUrl.protocol);
  const csp = pathname.startsWith("/api/")
    ? null
    : contentSecurityPolicy({
        nonce: createNonce(),
        dev: process.env.NODE_ENV === "development",
        supabaseUrl: getSupabaseConfig()?.url ?? null,
        https: protocol === "https:",
      });

  // Rebuilt after the session refresh changes the request's cookies.
  const next = () => {
    if (!csp) return NextResponse.next({ request });
    const headers = new Headers(request.headers);
    headers.set("Content-Security-Policy", csp);
    return NextResponse.next({ request: { headers } });
  };

  let response = next();
  if (readsSession(pathname)) response = await refreshSession(request, protocol, next);
  if (csp) response.headers.set("Content-Security-Policy", csp);
  return response;
}

// Only these read the session on the server: the journal pages, the auth pages
// (reset-password) and /api/readings. The auth callback sets its own cookies
// when it exchanges the code. Public pages and /api/reading, /api/feedback never
// read it, so they skip the Supabase round trip (#89). The browser client
// refreshes its own session either way.
function readsSession(pathname: string): boolean {
  return /^\/(journal|auth|api\/readings)(\/|$)/.test(pathname);
}

async function refreshSession(request: NextRequest, protocol: string, next: () => NextResponse) {
  // Without the Supabase settings there is no session to refresh. Let the route
  // run: the auth callback redirects to its failure page, and the pages that
  // need Supabase fail there with an error naming the variables (#152).
  const supabaseConfig = getSupabaseConfig();
  if (!supabaseConfig) return next();
  let response = next();

  const supabase = createServerClient(supabaseConfig.url, supabaseConfig.key, {
    cookieOptions: sessionCookieOptions(protocol),
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = next();
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Refresh session — do not add any logic between createServerClient and getUser
  await supabase.auth.getUser();

  return response;
}

export const config = {
  matcher: [
    // Session routes, prefetches included.
    "/journal/:path*",
    "/auth/:path*",
    "/api/readings/:path*",
    // Every page, for the CSP. Not static files, generated images, Vercel's
    // analytics beacons or .well-known (they run no scripts), or
    // next/link prefetches (RSC payloads, not documents). Browser prefetches and
    // prerenders (`Purpose: prefetch`) are documents, so they get it.
    {
      source:
        "/((?!api/|_next/static|_next/image|_vercel/|\\.well-known/|favicon.ico|images/|opengraph-image|icon|apple-icon|.*\\.(?:png|jpg|jpeg|svg|ico|webp|txt|xml|webmanifest)$).*)",
      missing: [{ type: "header", key: "next-router-prefetch" }],
    },
  ],
};

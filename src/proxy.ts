import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { contentSecurityPolicy, createNonce } from "@/lib/csp";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { requestProtocol, sessionCookieOptions } from "@/lib/supabase/cookie-options";
import { LANGUAGE_COOKIE, parseLanguage, resolveLanguage } from "@/lib/language";
import { LANGUAGE_HEADER } from "@/lib/request-language";
import { hasLanguagePrefix, localizedHref, stripLanguagePrefix } from "@/lib/localized-href";

/**
 * Three jobs:
 * - Spanish pages live under `/es` (#191). The prefix is rewritten away, so the
 *   same pages serve both languages, and the language travels to the server
 *   render in a request header (see getRequestLanguage). The URL alone decides
 *   the language. The one exception is the first-visit guess below.
 * - A first visit to an unprefixed page with no saved choice and a Spanish
 *   `Accept-Language` is sent to the `/es` page with a temporary redirect. The
 *   language switcher saves the choice in a cookie, which stops the redirect.
 * - Pages get a Content-Security-Policy with a fresh nonce (#135). Next.js reads
 *   the policy from the request headers and puts the nonce on its scripts, so
 *   it is set on the request as well as on the response.
 * - Routes that read the session on the server get it refreshed, since Server
 *   Components can't set cookies.
 */
export async function proxy(request: NextRequest) {
  // TEMP(#214): count proxy runs per request on the Vercel preview. Removed before merge.
  console.log("[proxy-run]", request.nextUrl.pathname, request.headers.get(LANGUAGE_HEADER));
  const prefixed = hasLanguagePrefix(request.nextUrl.pathname);
  // Next.js runs the proxy again on the path a rewrite leads to. That second
  // run is unprefixed and carries the header the first one set: keep the
  // language, and neither redirect nor rewrite again.
  const rewritten = !prefixed && request.headers.get(LANGUAGE_HEADER) === "es";
  const spanish = prefixed || rewritten;
  // The path the app serves: without the `/es` prefix.
  const pathname = prefixed ? stripLanguagePrefix(request.nextUrl.pathname) : request.nextUrl.pathname;

  // API routes and the auth callback have no Spanish twin: `/es/api/...` is a 404.
  if (prefixed && isUnprefixedOnly(pathname)) return new NextResponse(null, { status: 404 });

  if (!spanish && shouldGuessSpanish(request, pathname)) {
    const { search } = request.nextUrl;
    const url = new URL(localizedHref(`${pathname}${search}`, "es"), request.nextUrl);
    const redirect = NextResponse.redirect(url, 307);
    redirect.headers.append("Vary", "Accept-Language, Cookie");
    return redirect;
  }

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
    const headers = new Headers(request.headers);
    // The header means Spanish or nothing: drop any other value.
    if (spanish) headers.set(LANGUAGE_HEADER, "es");
    else headers.delete(LANGUAGE_HEADER);
    if (csp) headers.set("Content-Security-Policy", csp);
    if (!prefixed) return NextResponse.next({ request: { headers } });
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    return NextResponse.rewrite(url, { request: { headers } });
  };

  let response = next();
  if (readsSession(pathname)) response = await refreshSession(request, protocol, next);
  if (csp) response.headers.set("Content-Security-Policy", csp);
  // An unprefixed page can redirect on the cookie and Accept-Language, and the
  // header picks the language, so a shared cache must key on all of them.
  response.headers.append("Vary", spanish ? LANGUAGE_HEADER : `Accept-Language, Cookie, ${LANGUAGE_HEADER}`);
  return response;
}

/**
 * The first-visit guess: a page (not an API route or the auth callback) asked
 * with GET or HEAD, no saved language choice, and a browser that asks for Spanish.
 */
function shouldGuessSpanish(request: NextRequest, pathname: string): boolean {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  if (isUnprefixedOnly(pathname)) return false;
  // Any saved choice stops the guess. Redirecting a saved Spanish choice too
  // would trap the back button: Back from /es/... would bounce forward again.
  if (parseLanguage(request.cookies.get(LANGUAGE_COOKIE)?.value)) return false;
  return resolveLanguage(null, request.headers.get("accept-language")) === "es";
}

function isUnprefixedOnly(pathname: string): boolean {
  return pathname === "/api" || pathname.startsWith("/api/") || pathname === "/auth/callback";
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
    // Every Spanish page, prefetches included: the prefix only exists in the
    // URL, so a prefetch the proxy skips would find no page.
    "/es/:path*",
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

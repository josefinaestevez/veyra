import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { contentSecurityPolicy, createNonce } from "@/lib/csp";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { requestProtocol, sessionCookieOptions } from "@/lib/supabase/cookie-options";
import { LANGUAGE_COOKIE, parseLanguage, resolveLanguage } from "@/lib/language";
import { LANGUAGE_HEADER } from "@/lib/request-language";
import { hasLanguagePrefix, localizedHref, stripLanguagePrefix } from "@/lib/localized-href";
import { isPrivatePage, signInHref } from "@/lib/private-pages";

/**
 * Four jobs:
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
 * - Private pages (lib/private-pages) send signed-out visitors to the sign-in
 *   page in the same language, with the page they asked for in `next` (#211).
 *   It reuses the session refresh's getUser(), so it costs no extra round trip.
 */
export async function proxy(request: NextRequest) {
  const prefixed = hasLanguagePrefix(request.nextUrl.pathname);
  // Next.js can run the proxy again on the path a rewrite leads to: on a server
  // started with an explicit hostname such as `next start -H 127.0.0.1` (the
  // e2e setup), the rewrite URL (always `localhost`, the way NextURL writes
  // 127.0.0.1) doesn't match the server's own origin, so Next.js proxies it as
  // a second request. On Vercel it runs once (checked on a preview, #214). That
  // second run is unprefixed and carries the header the first one set: keep the
  // language, and neither redirect nor rewrite again. A client can send the
  // header too, which only changes its own uncached response (see Vary below).
  const rewritten = !prefixed && request.headers.get(LANGUAGE_HEADER) === "es";
  const spanish = prefixed || rewritten;
  // The path the app serves: without the `/es` prefix.
  const pathname = prefixed ? stripLanguagePrefix(request.nextUrl.pathname) : request.nextUrl.pathname;

  // API routes, the auth callback, files and metadata routes have no Spanish
  // twin: `/es/api/...` and `/es/sitemap.xml` are 404s (#215).
  if (prefixed && (isUnprefixedOnly(pathname) || isNotAPage(pathname))) return new NextResponse(null, { status: 404 });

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
  if (readsSession(pathname)) {
    const session = await refreshSession(request, protocol, next);
    response = session.response;
    // Signed out (and Supabase configured): sign in first, then come back.
    if (session.signedOut && isPrivatePage(pathname)) return signInRedirect(request, pathname, spanish, response);
  }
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
  // Files and metadata routes have no `/es` twin to send them to.
  if (isUnprefixedOnly(pathname) || isNotAPage(pathname)) return false;
  // Any saved choice stops the guess. Redirecting a saved Spanish choice too
  // would trap the back button: Back from /es/... would bounce forward again.
  if (parseLanguage(request.cookies.get(LANGUAGE_COOKIE)?.value)) return false;
  return resolveLanguage(null, request.headers.get("accept-language")) === "es";
}

// Files (anything with an extension) and metadata routes. Whole segments only,
// anywhere in the path, so a page like /iconography still works.
const NOT_A_PAGE = /\.[a-z0-9]+$|(^|\/)(opengraph-image|twitter-image|icon|apple-icon)\d*(\/|$)/i;

function isNotAPage(pathname: string): boolean {
  return NOT_A_PAGE.test(pathname);
}

function isUnprefixedOnly(pathname: string): boolean {
  return pathname === "/api" || pathname.startsWith("/api/") || pathname === "/auth/callback";
}

// The proxy refreshes the session for the Server Components that read it, since
// they can't set cookies: the journal pages and the auth pages (reset-password),
// plus /api/readings. Route handlers can set the refreshed cookies themselves
// through the server client, which is how /api/lesson-progress works, and the
// auth callback sets its own when it exchanges the code. Public pages never read
// it, so they skip the Supabase round trip (#89). The browser client refreshes
// its own session either way.
function readsSession(pathname: string): boolean {
  return isPrivatePage(pathname) || /^\/(auth|sign-in|api\/readings)(\/|$)/.test(pathname);
}

/**
 * A 307 to the sign-in page in the language of the URL, returning to the page
 * asked for, query included. The sign-in page checks `next` again (see
 * signInReturnPath), since anyone can write a link to it. Any cookies the
 * session refresh set or cleared go along.
 */
function signInRedirect(request: NextRequest, pathname: string, spanish: boolean, refreshed: NextResponse) {
  const language = spanish ? "es" : "en";
  const returnTo = localizedHref(`${pathname}${request.nextUrl.search}`, language);
  const redirect = NextResponse.redirect(new URL(signInHref(returnTo, language), request.nextUrl), 307);
  refreshed.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  // It depends on the session cookie: never cache it.
  redirect.headers.set("Cache-Control", "private, no-store");
  return redirect;
}

/**
 * Supabase Auth couldn't be reached or failed: whether the visitor is signed in
 * is unknown, so the page decides rather than sending a reader to sign in.
 */
function authUnavailable(error: unknown): boolean {
  if (!error) return false;
  if (isAuthRetryableFetchError(error)) return true;
  const status = (error as { status?: unknown }).status;
  return typeof status === "number" && status >= 500;
}

/**
 * Refreshes the session and says whether there is none. `signedOut` is false
 * when Supabase isn't configured or can't answer: nothing can be known, so the
 * route decides.
 */
async function refreshSession(
  request: NextRequest,
  protocol: string,
  next: () => NextResponse
): Promise<{ response: NextResponse; signedOut: boolean }> {
  // Without the Supabase settings there is no session to refresh. Let the route
  // run: the auth callback redirects to its failure page, and the pages that
  // need Supabase fail there with an error naming the variables (#152).
  const supabaseConfig = getSupabaseConfig();
  if (!supabaseConfig) return { response: next(), signedOut: false };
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
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  return { response, signedOut: !user && !authUnavailable(error) };
}

export const config = {
  matcher: [
    // Session routes, prefetches included.
    "/journal/:path*",
    "/auth/:path*",
    "/sign-in",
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

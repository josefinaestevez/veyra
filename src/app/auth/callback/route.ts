import type { NextRequest } from "next/server";
import { authCookieOptions } from "@josefinaestevez/auth";
import { createAuthCallbackHandler } from "@josefinaestevez/auth/supabase/callback";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { requestProtocol } from "@/lib/request-protocol";
import { authFailurePath, isResetPasswordPath } from "@/lib/safe-redirect";
import { languageOfPath, localizedHref, stripLanguagePrefix } from "@/lib/localized-href";
import { isPrivatePage } from "@/lib/private-pages";

/**
 * Exchanges the code for a session and returns to `next`. The handler is made
 * per request, so it follows the request's protocol and the current settings.
 */
export async function GET(request: NextRequest) {
  const config = getSupabaseConfig();
  const hasCode = Boolean(request.nextUrl.searchParams.get("code"));

  const handler = createAuthCallbackHandler({
    config,
    cookieOptions: authCookieOptions({ protocol: requestProtocol(request.headers, request.nextUrl.protocol) }),
    // No code: cancelled or denied at the provider, or an email link that was
    // used or expired. A reading kept for this sign-in is shown again with the
    // error, not lost; a password reset link lands on the reset page.
    errorPath: (next) => {
      if (!config) {
        // Keep the reader's reading rather than send a raw 500 (#152).
        console.error(
          "Auth callback without Supabase settings: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
        );
        return authFailurePath(withoutSupabase(next));
      }
      // The package keeps the reason to itself.
      if (hasCode) console.error("Auth code exchange failed: see the Auth logs in Supabase for the reason.");
      return authFailurePath(next);
    },
  });
  return handler(request);
}

/** The reset page, and the sign-in page for a private page, need Supabase too: go home instead. */
function withoutSupabase(next: string): string {
  const { pathname } = new URL(next, "http://localhost");
  const needsSupabase = isResetPasswordPath(next) || isPrivatePage(stripLanguagePrefix(pathname));
  return needsSupabase ? localizedHref("/", languageOfPath(pathname)) : next;
}

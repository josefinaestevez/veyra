import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { authFailurePath, isResetPasswordPath, safeRedirectPath } from "@/lib/safe-redirect";
import { languageOfPath, localizedHref, stripLanguagePrefix } from "@/lib/localized-href";
import { isPrivatePage } from "@/lib/private-pages";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeRedirectPath(searchParams.get("next"));

  // No code: cancelled or denied at the provider, or an email link that was
  // used or expired. A reading kept for this sign-in is shown again with the
  // error, not lost; a password reset link lands on the reset page.
  const failureUrl = `${origin}${authFailurePath(next)}`;

  if (!code) return NextResponse.redirect(failureUrl);

  if (!getSupabaseConfig()) {
    // Keep the reader's reading rather than send a raw 500 (#152).
    console.error(
      "Auth callback without Supabase settings: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
    // The reset page and the sign-in page for a private page need Supabase
    // too, so those go home instead.
    const needsSupabase =
      isResetPasswordPath(next) || isPrivatePage(stripLanguagePrefix(new URL(next, origin).pathname));
    const target = needsSupabase ? localizedHref("/", languageOfPath(next)) : next;
    return NextResponse.redirect(`${origin}${authFailurePath(target)}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("Auth code exchange failed:", error);
    return NextResponse.redirect(failureUrl);
  }

  return NextResponse.redirect(`${origin}${next}`);
}

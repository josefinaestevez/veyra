import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { authFailurePath, safeRedirectPath } from "@/lib/safe-redirect";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeRedirectPath(searchParams.get("next"));

  // No code: cancelled or denied at the provider, or an email link that was
  // used or expired. A reading kept for this sign-in is shown again with the
  // error, not lost; a password reset link lands on the reset page.
  const failureUrl = `${origin}${authFailurePath(next)}`;

  if (!code) return NextResponse.redirect(failureUrl);

  let supabase;
  try {
    supabase = await createClient();
  } catch (configError) {
    // Missing Supabase settings: keep the reader's reading, don't send a raw 500.
    console.error("Auth callback without Supabase settings:", configError);
    return NextResponse.redirect(failureUrl);
  }
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("Auth code exchange failed:", error);
    return NextResponse.redirect(failureUrl);
  }

  return NextResponse.redirect(`${origin}${next}`);
}

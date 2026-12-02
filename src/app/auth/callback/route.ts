import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/safe-redirect";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeRedirectPath(searchParams.get("next"));

  const failureUrl = `${origin}/?auth_error=1`;

  if (!code) return NextResponse.redirect(failureUrl);

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("Auth code exchange failed:", error);
    return NextResponse.redirect(failureUrl);
  }

  return NextResponse.redirect(`${origin}${next}`);
}

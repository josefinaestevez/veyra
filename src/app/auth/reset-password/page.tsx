import type { Metadata } from "next";
import { translations } from "@/lib/translations";
import { getRequestLanguage } from "@/lib/request-language";
import { createClient } from "@/lib/supabase/server";
import { HeaderLayout } from "@/components/ui/HeaderLayout";
import { ResetLinkExpired, ResetPasswordForm } from "@/components/auth/ResetPassword";
import { AUTH_ERROR_PARAM } from "@/lib/safe-redirect";

export async function generateMetadata(): Promise<Metadata> {
  const { pageMeta } = translations[await getRequestLanguage()];
  return { ...pageMeta.resetPassword, robots: { index: false } };
}

/**
 * Where a password reset link lands (#30), through /auth/callback, which has
 * signed the reader in with a recovery session. Signed in, they choose a new
 * password. Signed out, or sent back by the callback because the link failed
 * or expired (`?auth_error=1`), they are told so and can ask for a new link.
 */
export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const linkFailed = (await searchParams)[AUTH_ERROR_PARAM] === "1";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <HeaderLayout>
      {user && !linkFailed ? <ResetPasswordForm /> : <ResetLinkExpired signedIn={Boolean(user)} />}
    </HeaderLayout>
  );
}

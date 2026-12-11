import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { confirmedUser } from "@/lib/supabase/session-state";
import { HeaderLayout } from "@/components/ui/HeaderLayout";
import { SignInPanel } from "@/components/auth/SignInPanel";
import { getRequestLanguage } from "@/lib/request-language";
import { NEXT_PARAM } from "@/lib/private-pages";
import { AUTH_ERROR_PARAM, signInReturnPath } from "@/lib/safe-redirect";
import { translations } from "@/lib/translations";

export async function generateMetadata(): Promise<Metadata> {
  const { pageMeta } = translations[await getRequestLanguage()];
  return { ...pageMeta.signIn, robots: { index: false } };
}

/**
 * Where the proxy sends signed-out visitors of private pages (#211), with the
 * page they asked for in `next`. The sign-in form is the one the sign-in
 * window shows. Once signed in, here or already, the reader goes to `next`
 * if it is a same-origin path, otherwise home.
 */
export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const language = await getRequestLanguage();
  const rawNext = params[NEXT_PARAM];
  const returnTo = signInReturnPath(typeof rawNext === "string" ? rawNext : null, language);

  const supabase = await createClient();
  // An account whose email isn't confirmed counts as signed out (#224).
  const user = confirmedUser((await supabase.auth.getUser()).data.user);
  if (user) redirect(returnTo);

  return (
    <HeaderLayout>
      <main className="max-w-sm mx-auto px-6 py-16">
        <SignInPanel returnTo={returnTo} signInFailed={params[AUTH_ERROR_PARAM] === "1"} />
      </main>
    </HeaderLayout>
  );
}

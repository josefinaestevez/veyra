"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { signInHref } from "@/lib/private-pages";

/**
 * On a lesson for signed-in readers: signing out while on it leaves for the
 * sign-in page, which brings the reader back after signing in again. The proxy
 * and the page only check when the page is requested. Rendered only once the
 * server has seen a signed-in reader, so a signed-out state here means they
 * signed out (or their session ended). No "was signed in" memory: the lesson
 * progress provider remounts the page when the reader changes, which would
 * reset it.
 */
export function SignedOutGuard() {
  const { user, isLoadingAuth } = useAuth();
  const { language } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (isLoadingAuth || user) return;
    router.replace(signInHref(pathname, language));
  }, [user, isLoadingAuth, pathname, language, router]);

  return null;
}

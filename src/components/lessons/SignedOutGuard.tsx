"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { signInHref } from "@/lib/private-pages";

/**
 * On a lesson for signed-in readers: signing out while on it leaves for the
 * sign-in page, which brings the reader back after signing in again. The proxy
 * and the page only check when the page is requested.
 */
export function SignedOutGuard() {
  const { user, isLoadingAuth } = useAuth();
  const { language } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  // Only a sign-out seen here counts: the server already checked the first render.
  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (isLoadingAuth) return;
    if (user) {
      wasSignedIn.current = true;
    } else if (wasSignedIn.current) {
      router.replace(signInHref(pathname, language));
    }
  }, [user, isLoadingAuth, pathname, language, router]);

  return null;
}

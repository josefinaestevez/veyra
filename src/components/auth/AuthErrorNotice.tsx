"use client";

import { useCallback, useEffect } from "react";
import { Alert } from "@josefinaestevez/ui";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { localizedHref } from "@/lib/localized-href";

/** Shown when the auth callback redirects back with ?auth_error=1, until a session exists. */
export function AuthErrorNotice() {
  const { t, language } = useLanguage();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const hasError = searchParams.get("auth_error") === "1";

  const clearError = useCallback(() => {
    const params = new URLSearchParams(searchParams);
    params.delete("auth_error");
    const query = params.toString();
    // Whether usePathname includes the /es prefix or not, the result has it exactly when the page is Spanish.
    const path = localizedHref(pathname, language);
    router.replace(query ? `${path}?${query}` : path, { scroll: false });
  }, [pathname, router, searchParams, language]);

  useEffect(() => {
    if (hasError && user) clearError();
  }, [hasError, user, clearError]);

  if (!hasError || user) return null;

  return (
    <Alert onDismiss={clearError} dismissLabel={t.home.dismiss} className="mb-8 text-left">
      {t.home.authError}
    </Alert>
  );
}

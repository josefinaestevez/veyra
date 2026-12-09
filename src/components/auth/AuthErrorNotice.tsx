"use client";

import { useCallback, useEffect } from "react";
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
    <div
      role="alert"
      className="mb-8 flex items-center gap-4 rounded-md border border-red-500/20 bg-red-500/5 px-4 py-2 text-left"
    >
      <p className="font-sans text-arcana-danger text-sm">{t.home.authError}</p>
      <button
        type="button"
        onClick={clearError}
        aria-label={t.home.dismiss}
        className="font-sans text-arcana-muted text-sm hover:text-arcana-mist transition-colors"
      >
        ✕
      </button>
    </div>
  );
}

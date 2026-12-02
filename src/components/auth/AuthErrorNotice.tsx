"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";

/** Shown when the auth callback redirects back with ?auth_error=1. */
export function AuthErrorNotice() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  if (searchParams.get("auth_error") !== "1") return null;

  return (
    <div
      role="alert"
      className="mb-8 flex items-center gap-4 rounded-md border border-red-500/20 bg-red-500/5 px-4 py-2 text-left"
    >
      <p className="font-sans text-red-400/80 text-sm">{t.home.authError}</p>
      <button
        type="button"
        onClick={() => router.replace(pathname, { scroll: false })}
        aria-label={t.home.dismiss}
        className="font-sans text-arcana-mist/50 text-sm hover:text-arcana-mist transition-colors"
      >
        ✕
      </button>
    </div>
  );
}

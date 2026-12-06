"use client";

import { LanguageProvider } from "@/contexts/LanguageContext";
import type { Language } from "@/lib/translations";
import { AuthProvider } from "@/contexts/AuthContext";
import { AuthModal } from "@/components/auth/AuthModal";

export function Providers({ language, children }: { language: Language; children: React.ReactNode }) {
  return (
    <LanguageProvider initialLanguage={language}>
      <AuthProvider>
        {children}
        <AuthModal />
      </AuthProvider>
    </LanguageProvider>
  );
}

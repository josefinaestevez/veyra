"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function OAuthConsentPage() {
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center">
      <p className="font-sans text-arcana-mist/40 text-sm">Redirecting to Google…</p>
    </main>
  );
}

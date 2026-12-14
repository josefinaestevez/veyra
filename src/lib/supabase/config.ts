export interface SupabaseConfig {
  url: string;
  key: string;
}

/**
 * The Supabase URL and anon key, or `null` when either is missing or blank. Read with
 * literal `process.env.NEXT_PUBLIC_*` names so Next.js inlines them in the
 * browser bundle. Same names as in `@josefinaestevez/auth`, which replaces this
 * once this app adopts it (#7).
 */
export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return url && key ? { url, key } : null;
}

/** Like `getSupabaseConfig()`, but throws an error that names the missing variables. */
export function requireSupabaseConfig(): SupabaseConfig {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error(
      "Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (see .env.example)."
    );
  }
  return config;
}

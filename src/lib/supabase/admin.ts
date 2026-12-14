import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * A Supabase client with the project's secret key, which bypasses row-level
 * security and can use the Auth admin API. Server only: `SUPABASE_SECRET_KEY`
 * has no `NEXT_PUBLIC_` prefix, so it never reaches the browser bundle. Used
 * only to delete the signed-in user's own account (#245). Null when the URL or
 * the key is missing or blank.
 */
export function createAdminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

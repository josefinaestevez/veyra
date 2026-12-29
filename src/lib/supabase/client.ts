import { createBrowserClient } from "@josefinaestevez/auth/supabase/client";
import { requireSupabaseConfig } from "./config";

/** The Supabase client for Client Components, with this app's settings (see config.ts). */
export function createClient() {
  return createBrowserClient(requireSupabaseConfig());
}

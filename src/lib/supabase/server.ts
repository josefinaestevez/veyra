import { createServerClient } from "@josefinaestevez/auth/supabase/server";
import { requireSupabaseConfig } from "./config";

/** The Supabase client for Server Components and route handlers, with this app's settings (see config.ts). */
export async function createClient() {
  return createServerClient(requireSupabaseConfig());
}

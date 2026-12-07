import { afterEach, describe, expect, it, vi } from "vitest";
import { getSupabaseConfig, requireSupabaseConfig } from "./config";

afterEach(() => vi.unstubAllEnvs());

describe("Supabase config", () => {
  it("returns the URL and key when both are set, trimmed", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co\n");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
    expect(getSupabaseConfig()).toEqual({ url: "https://example.supabase.co", key: "anon-key" });
    expect(requireSupabaseConfig()).toEqual({ url: "https://example.supabase.co", key: "anon-key" });
  });

  it.each([
    ["the URL", "", "anon-key"],
    ["the key", "https://example.supabase.co", ""],
    ["a blank key", "https://example.supabase.co", " \n"],
  ])("is null without %s, and requireSupabaseConfig names the variables", (_, url, key) => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", url);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", key);
    expect(getSupabaseConfig()).toBeNull();
    expect(() => requireSupabaseConfig()).toThrow(/NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY/);
  });
});

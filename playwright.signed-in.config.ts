import { defineConfig, devices } from "@playwright/test";
import { localSupabase } from "./e2e/signed-in/local-supabase";

/**
 * Signed-in flows (e2e/signed-in/), against a local Supabase in Docker:
 * `npx supabase start`, then `npm run test:e2e:auth`. Never the hosted
 * project: localSupabase() refuses any URL that isn't on this machine.
 * Gemini is still faked in the browser (see e2e/fixtures.ts). Emails (the
 * password reset link) are read from the stack's mail catcher, Mailpit.
 *
 * The browser uses `localhost`, not 127.0.0.1: `next start` gives the proxy a
 * `localhost` request URL whatever host was used, so its redirects to the
 * sign-in page go there, and the session cookies must be for that host.
 * The server still only listens on 127.0.0.1.
 */
const PORT = Number(process.env.E2E_PORT ?? 3100);
const baseURL = `http://localhost:${PORT}`;
const isCI = !!process.env.CI;
const supabase = localSupabase();

const appEnv = {
  NEXT_PUBLIC_SUPABASE_URL: supabase.url,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: supabase.anonKey,
  // The local stack's service role key, for deleting an account (#245).
  SUPABASE_SECRET_KEY: supabase.serviceRoleKey,
  GEMINI_API_KEY: "e2e-fake-key",
  RESEND_API_KEY: "",
  // Blank, so a local .env file cannot point the run at a real rate limit store.
  UPSTASH_REDIS_REST_URL: "",
  UPSTASH_REDIS_REST_TOKEN: "",
  KV_REST_API_URL: "",
  KV_REST_API_TOKEN: "",
  NEXT_PUBLIC_URL: baseURL,
  NEXT_PUBLIC_KOFI_URL: "",
  NEXT_PUBLIC_APPLE_SIGN_IN: "",
};

export default defineConfig({
  testDir: "./e2e/signed-in",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  failOnFlakyTests: isCI,
  // GitHub's runners for public repos have 4 vCPUs. The tests run against a
  // production build, so a worker never waits on a route compiling.
  workers: isCI ? 4 : undefined,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    locale: "en-US",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "signed-in",
      testMatch: /.*\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- --hostname 127.0.0.1 --port ${PORT}`,
    url: baseURL,
    env: appEnv,
    reuseExistingServer: false,
    timeout: 300_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});

import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);
const baseURL = `http://127.0.0.1:${PORT}`;
const isCI = !!process.env.CI;

/**
 * Env for the app under test. Dummy values only: guest flows never reach
 * Supabase, and Gemini is faked in the browser (see e2e/fixtures.ts). The fake
 * Gemini key makes any unmocked call fail instead of using a real key from a
 * local .env file (process env wins over .env files in Next.js).
 */
const appEnv = {
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54399",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "e2e-dummy-anon-key",
  GEMINI_API_KEY: "e2e-fake-key",
  RESEND_API_KEY: "",
  NEXT_PUBLIC_GA_ID: "",
  NEXT_PUBLIC_URL: baseURL,
};

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    locale: "en-US",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  // Add more projects here (for example a setup project plus signed-in flows)
  // by matching on file names; guest specs live in e2e/*.spec.ts.
  projects: [
    {
      name: "guest",
      testMatch: /.*\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- --hostname 127.0.0.1 --port ${PORT}`,
    url: baseURL,
    env: appEnv,
    reuseExistingServer: !isCI,
    timeout: 240_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});

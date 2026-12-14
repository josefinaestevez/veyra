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
  // Blank, so a local .env file cannot point the run at a real rate limit store.
  UPSTASH_REDIS_REST_URL: "",
  UPSTASH_REDIS_REST_TOKEN: "",
  KV_REST_API_URL: "",
  KV_REST_API_TOKEN: "",
  NEXT_PUBLIC_URL: baseURL,
  NEXT_PUBLIC_KOFI_URL: "https://ko-fi.com/e2e-dummy",
  // Shows "Continue with Apple"; Apple itself is stubbed in the tests (#246).
  NEXT_PUBLIC_APPLE_SIGN_IN: "true",
};

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  // One retry in CI marks a test as flaky in the report; failOnFlakyTests still
  // fails the job, so flakes are not hidden and their traces get uploaded.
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
  // Guest specs live in e2e/*.spec.ts. Signed-in flows need a local Supabase
  // and have their own config (playwright.signed-in.config.ts).
  projects: [
    {
      name: "guest",
      testMatch: /.*\.spec\.ts/,
      testIgnore: /signed-in\//,
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- --hostname 127.0.0.1 --port ${PORT}`,
    url: baseURL,
    env: appEnv,
    // Always start a fresh server so tests never run against a stale build
    // or a server that has real keys.
    reuseExistingServer: false,
    timeout: 300_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});

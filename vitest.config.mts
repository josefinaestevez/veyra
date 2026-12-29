import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.ts"],
    // Node can't resolve `next/server` from an installed ESM package. Inlining it
    // also lets `vi.mock("@supabase/ssr")` reach it.
    server: { deps: { inline: ["@josefinaestevez/auth"] } },
    // Blank, so variables exported in the shell cannot point tests at a real rate limit store.
    env: { UPSTASH_REDIS_REST_URL: "", UPSTASH_REDIS_REST_TOKEN: "", KV_REST_API_URL: "", KV_REST_API_TOKEN: "" },
    // Node 25+ has its own localStorage and sessionStorage (undefined without
    // --localstorage-file), which hide jsdom's in the hook tests. Turned off so
    // jsdom's are used; the flag also exists on older Node.
    execArgv: ["--no-experimental-webstorage"],
    // Used by `npm run test:coverage` (#20). `npm test` stays coverage-free.
    coverage: {
      provider: "v8",
      // List every source file, not only the ones a test imports, so untested
      // code shows up at 0% instead of being left out.
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.ts", // the tests themselves
        "src/test/**", // test helpers (the Supabase query fake)
        "src/types/**", // type-only declarations, no runtime code
        "src/constants/**", // card data, Spanish names: large constant tables
        "src/**/*.d.ts",
      ],
      reporter: ["text", "text-summary", "html", "lcov", "json-summary"],
      // Write the report even when a test fails, so CI still shows the coverage summary.
      reportOnFailure: true,
      reportsDirectory: "coverage",
      // A little below the last measured numbers, so a real drop fails CI but a
      // small refactor does not. Raise them as tests grow. The React pages and
      // components are tested end to end with Playwright, not here (only hooks
      // with logic of their own run here, in jsdom), which is why the global
      // numbers are much lower than src/lib.
      thresholds: {
        statements: 50,
        branches: 50,
        functions: 44,
        lines: 48,
        "src/lib/**": {
          statements: 91,
          branches: 91,
          functions: 86,
          lines: 92,
        },
      },
    },
  },
});

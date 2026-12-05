import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.ts"],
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
        "src/constants/**", // card data, Spanish names, curated questions: large constant tables
        "src/**/*.d.ts",
      ],
      reporter: ["text", "text-summary", "html", "lcov", "json-summary"],
      reportsDirectory: "coverage",
      // A little below the numbers measured when this was added, so a real
      // drop fails CI but a small refactor does not. Raise them as tests grow.
      // The React pages and components are tested end to end with Playwright,
      // not here, which is why the global numbers are much lower than src/lib.
      thresholds: {
        statements: 43,
        branches: 45,
        functions: 34,
        lines: 41,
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

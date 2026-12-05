// Prints a Markdown table of the unit test coverage, for the CI job summary.
// Reads coverage/coverage-summary.json, written by `npm run test:coverage`.
//
//   node scripts/coverage-summary.mjs >> "$GITHUB_STEP_SUMMARY"
import { readFile } from "node:fs/promises";

const METRICS = ["statements", "branches", "functions", "lines"];

const summary = JSON.parse(await readFile("coverage/coverage-summary.json", "utf8"));

// src/lib has its own threshold, so show it on its own row too.
const lib = Object.fromEntries(METRICS.map((metric) => [metric, { covered: 0, total: 0 }]));
for (const [file, entry] of Object.entries(summary)) {
  if (!file.includes("/src/lib/")) continue;
  for (const metric of METRICS) {
    lib[metric].covered += entry[metric].covered;
    lib[metric].total += entry[metric].total;
  }
}

function cell({ covered, total }) {
  const pct = total ? Math.floor((10000 * covered) / total) / 100 : 100;
  return `${pct}% (${covered}/${total})`;
}

const rows = [
  ["All files in `src`", summary.total],
  ["`src/lib`", lib],
];

console.log(
  [
    "### Unit test coverage",
    "",
    "| Scope | Statements | Branches | Functions | Lines |",
    "| --- | --- | --- | --- | --- |",
    ...rows.map(([name, m]) => `| ${name} | ${METRICS.map((metric) => cell(m[metric])).join(" | ")} |`),
    "",
    "Thresholds are in `vitest.config.mts`. The HTML and lcov report is in the `coverage-report` artifact.",
  ].join("\n"),
);

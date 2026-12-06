import path from "node:path";
import { expect, type Page } from "@playwright/test";

const axePath = path.join(process.cwd(), "node_modules", "axe-core", "axe.min.js");

const STRUCTURE_RULES = new Set([
  "page-has-heading-one",
  "heading-order",
  "landmark-one-main",
  "landmark-no-duplicate-main",
  "landmark-main-is-top-level",
  "region",
]);

interface AxeViolation {
  id: string;
  impact: string | null;
  help: string;
  nodes: { target: string[] }[];
}

/**
 * Runs axe-core on the page as it is now. A step fails on any serious or
 * critical violation, and on the page-structure rules below, which axe rates
 * lower but which this app keeps clean: one main landmark, one h1, no skipped
 * heading levels (#53). Set AXE_LOG=1 to print every violation, any impact.
 */
export async function expectNoA11yViolations(page: Page, step: string) {
  // Let entrance animations (cards fading in) end, so contrast is measured on
  // the final colors. Looping ones (the loader) never end and are skipped.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
  await page.addScriptTag({ path: axePath });
  const violations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Document) => Promise<{ violations: AxeViolation[] }> } })
      .axe;
    const results = await axe.run(document);
    return results.violations.map(({ id, impact, help, nodes }) => ({
      id,
      impact,
      help,
      nodes: nodes.map(({ target }) => ({ target })),
    }));
  });
  const blocking = violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical" || STRUCTURE_RULES.has(v.id),
  );
  const summary = blocking.map(
    (v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
  );
  if (process.env.AXE_LOG) {
    console.log(
      `[axe] ${step}: ${violations.length} violation(s)${violations.map((v) => ` ${v.id}/${v.impact}`).join("")}`,
    );
  }
  // Soft, so one run reports every step.
  expect.soft(summary, `axe violations on ${step}`).toEqual([]);

  // What axe can't tell from one snapshot: exactly one main and one h1.
  await expect.soft(page.getByRole("main"), `one main on ${step}`).toHaveCount(1);
  await expect.soft(page.getByRole("heading", { level: 1 }), `one h1 on ${step}`).toHaveCount(1);
}

import { expect, test } from "./fixtures";

for (const { path, name } of [
  { path: "/", name: "Support Lucero (opens in a new tab)" },
  { path: "/es", name: "Apoya Lucero (se abre en una pestaña nueva)" },
]) {
  test(`the footer on ${path} links to the tip jar in a new tab, and says so`, async ({ page }) => {
    await page.goto(path);
    const link = page.getByRole("contentinfo").getByRole("link", { name, exact: true });
    await expect(link).toHaveAttribute("href", "https://ko-fi.com/e2e-dummy");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener");
  });
}

import { expect, test } from "./fixtures";

for (const { path, name } of [
  { path: "/", name: "Support Veyra" },
  { path: "/es", name: "Apoya Veyra" },
]) {
  test(`the footer on ${path} links to the tip jar in a new tab`, async ({ page }) => {
    await page.goto(path);
    const link = page.getByRole("contentinfo").getByRole("link", { name });
    await expect(link).toHaveAttribute("href", "https://ko-fi.com/e2e-dummy");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener");
  });
}

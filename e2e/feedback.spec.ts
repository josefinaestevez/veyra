import { expect, test } from "./fixtures";

const CASES = [
  { status: 429, error: "Too many requests", message: /try again in a few minutes/ },
  { status: 500, error: "Could not send feedback", message: "Something went wrong. Please try again." },
];

for (const { status, error, message } of CASES) {
  test(`feedback answered ${status} says what to do and keeps the message`, async ({ page }) => {
    await page.route("**/api/feedback", (route) => route.fulfill({ status, json: { error } }));
    await page.goto("/feedback");
    const field = page.getByPlaceholder("What's on your mind?");
    await field.fill("A message that is not sent.");
    await page.getByRole("button", { name: "Send" }).click();

    await expect(page.getByRole("alert").filter({ hasText: message })).toBeVisible();
    await expect(field).toHaveValue("A message that is not sent.");
  });
}

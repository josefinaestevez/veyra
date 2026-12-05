import { randomUUID } from "node:crypto";
import { expect, insertReading, signIn, test } from "./fixtures";

test("the journal, an entry and a missing entry have their own titles", async ({ page, admin, account }) => {
  const id = await insertReading(admin, account.id, { title: "A Titled Reading", cardIds: ["the-star"] });
  await page.goto("/");
  await signIn(page, account);

  await page.goto("/journal");
  await expect(page).toHaveTitle("Journal · Veyra");

  await page.goto(`/journal/${id}`);
  await expect(page.getByText("A Titled Reading").first()).toBeVisible();
  await expect(page).toHaveTitle("Journal Entry · Veyra");

  await page.goto(`/journal/${randomUUID()}`);
  await expect(page).toHaveTitle("Reading Not Found · Veyra");
  await expect(page.locator("title")).toHaveCount(1);
});

import { randomUUID } from "node:crypto";
import { expect, insertReading, signIn, test } from "./fixtures";

test("the journal and a journal entry have their own titles", async ({ page, admin, account }) => {
  const id = await insertReading(admin, account.id, { title: "A Titled Reading", cardIds: ["the-star"] });
  await page.goto("/");
  await signIn(page, account);

  await page.goto("/journal");
  await expect(page).toHaveTitle("Journal · Lucero Tarot");

  await page.goto(`/journal/${id}`);
  await expect(page.getByText("A Titled Reading").first()).toBeVisible();
  await expect(page).toHaveTitle("Journal entry · Lucero Tarot");

  await expect(page.locator("title")).toHaveCount(1);

  // The page streams its title before the lookup finds nothing, so a missing
  // entry keeps the entry title.
  await page.goto(`/journal/${randomUUID()}`);
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page).toHaveTitle("Journal entry · Lucero Tarot");
});

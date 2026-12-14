import { expect, insertReading, readingsOf, signIn, test } from "./fixtures";

test("a reader can delete their account, with its readings, from the journal", async ({ page, admin, account }) => {
  await insertReading(admin, account.id, { title: "A Kept Reading", cardIds: ["the-fool"] });
  await page.goto("/");
  await signIn(page, account);
  await page.getByRole("link", { name: "Journal", exact: true }).click();
  await expect(page.getByText("1 reading saved")).toBeVisible();

  // Cancel first: nothing is deleted.
  await page.getByRole("button", { name: "Delete account" }).click();
  const dialog = page.getByRole("dialog", { name: "Delete your account?" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Every reading saved in your journal.")).toBeVisible();
  await expect(dialog.getByText("This can’t be undone.")).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  expect((await admin.auth.admin.getUserById(account.id)).data.user).not.toBeNull();

  await page.getByRole("button", { name: "Delete account" }).click();
  await dialog.getByRole("button", { name: "Delete my account" }).click();

  // Home, signed out.
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();

  // The user is gone, and their readings with them (on delete cascade).
  const { data, error } = await admin.auth.admin.getUserById(account.id);
  expect(error).not.toBeNull();
  expect(data.user).toBeNull();
  expect(await readingsOf(admin, account.id)).toEqual([]);

  // The session is gone: the journal asks to sign in.
  await page.goto("/journal");
  await expect(page).toHaveURL(/\/sign-in/);
});

test("the delete route refuses a request from another site", async ({ page, admin, account }) => {
  await page.goto("/");
  await signIn(page, account);
  // page.request carries the page's session cookies, as a cross-site form or script would try to.
  const response = await page.request.delete("/api/account", { headers: { Origin: "https://evil.example" } });
  expect(response.status()).toBe(403);
  expect((await admin.auth.admin.getUserById(account.id)).data.user).not.toBeNull();
});

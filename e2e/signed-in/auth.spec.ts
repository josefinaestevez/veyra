import { expect, insertReading, readingsOf, sessionAccessToken, signIn, submitSignIn, test } from "./fixtures";

test("signing out ends the session and closes the journal", async ({ page, admin, account }) => {
  await insertReading(admin, account.id, { title: "A Private Reading", cardIds: ["the-hermit"] });
  await page.goto("/");
  await signIn(page, account);

  const { data: before } = await admin.auth.admin.getUserById(account.id);
  expect(before.user?.last_sign_in_at, "sign-in recorded").toBeTruthy();
  const token = await sessionAccessToken(page);
  expect((await admin.auth.getUser(token)).data.user?.id).toBe(account.id);

  await page.goto("/journal");
  await expect(page.getByText("A Private Reading")).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Journal", exact: true })).toHaveCount(0);

  // The session is revoked in Supabase, not only forgotten by the browser.
  await expect
    .poll(async () => (await admin.auth.getUser(token)).error?.status, { message: "old token rejected" })
    .toBeGreaterThanOrEqual(400);

  // The journal asks the visitor to sign in and its API turns them away; the reading is untouched.
  await page.goto("/journal");
  await expect(page).toHaveURL(/\/journal$/);
  await expect(page.getByRole("main").getByText("Sign in to see your journal.")).toBeVisible();
  await expect(page.getByText("A Private Reading")).toHaveCount(0);
  expect((await page.request.get("/api/readings")).status()).toBe(401);
  expect(await readingsOf(admin, account.id)).toHaveLength(1);
});

test("a wrong password shows the friendly message and doesn't sign in", async ({ page, admin, account }) => {
  await page.goto("/");
  const dialog = await submitSignIn(page, account.email, "not-the-password");

  await expect(dialog.getByRole("alert")).toHaveText("That email and password don't match. Please try again.");
  await expect(dialog.getByText("Invalid login credentials")).toHaveCount(0);

  const { data } = await admin.auth.admin.getUserById(account.id);
  expect(data.user?.last_sign_in_at ?? null, "no sign-in recorded").toBeNull();

  // Still signed out once the window is closed.
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  await page.goto("/journal");
  await expect(page.getByRole("main").getByText("Sign in to see your journal.")).toBeVisible();
});

test("signing up with an email that has an account says so", async ({ page, admin, account }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("tab", { name: "Sign up", exact: true }).click();
  await dialog.getByRole("textbox", { name: "Email" }).fill(account.email);
  await dialog.getByLabel("Password").fill("another-long-password");
  await dialog.getByRole("button", { name: "Create account" }).click();

  await expect(dialog.getByRole("alert")).toHaveText(
    "There's already an account with this email. Try signing in instead."
  );

  // The existing account is left as it was: no sign-in, and its password still works.
  const { data } = await admin.auth.admin.getUserById(account.id);
  expect(data.user?.last_sign_in_at ?? null).toBeNull();
  await dialog.getByRole("button", { name: "Close" }).click();
  await signIn(page, account);
});

test("the Spanish journal reads the session behind the /es rewrite, and stays in Spanish through delete", async ({
  page,
  admin,
  account,
}) => {
  await insertReading(admin, account.id, { title: "A Private Reading", cardIds: ["the-hermit"] });
  await page.goto("/");
  await signIn(page, account);

  await page.goto("/es/journal");
  await expect(page).toHaveURL(/\/es\/journal$/);
  await expect(page.getByRole("main").getByRole("heading", { level: 1, name: "Tu diario" })).toBeVisible();
  await page.getByText("A Private Reading").click();
  await expect(page).toHaveURL(/\/es\/journal\/[\w-]+$/);

  await page.getByRole("button", { name: "Eliminar lectura" }).click();
  await page.getByRole("button", { name: "Sí, eliminar" }).click();
  await expect(page).toHaveURL(/\/es\/journal$/);
  expect(await readingsOf(admin, account.id)).toHaveLength(0);
});

import { randomUUID } from "node:crypto";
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

test("the account section says who is signed in", async ({ page, account }) => {
  await page.goto("/");
  await signIn(page, account);
  await page.goto("/journal");
  const section = page.getByRole("region", { name: "Your account" });
  await expect(section.getByText(`Signed in as ${account.email}.`, { exact: true })).toBeVisible();
  await expect(section.getByText("Using Sign in with Apple.")).toHaveCount(0);
  await expect(section.getByText(/Hide My Email/)).toHaveCount(0);
});

// Sign in with Apple can't run here, so this account stands in for one made by
// it: a "Hide My Email" relay address and Apple as its identity (#246). It also
// has a password so the test can sign in.
test("an account from Sign in with Apple shows its relay address, in Spanish too", async ({ page, admin }) => {
  const email = `${randomUUID().slice(0, 10)}@privaterelay.appleid.com`;
  const password = `pw-${randomUUID()}`;
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  try {
    const updated = await admin.auth.admin.updateUserById(data.user.id, {
      app_metadata: { provider: "apple", providers: ["apple", "email"] },
    });
    if (updated.error) throw updated.error;

    await page.goto("/");
    await signIn(page, { id: data.user.id, email, password });
    await page.goto("/journal");
    const section = page.getByRole("region", { name: "Your account" });
    await expect(section.getByText(`Signed in as ${email}. Using Sign in with Apple.`)).toBeVisible();
    await expect(section.getByText(/private address Apple made for you with Hide My Email/)).toBeVisible();

    await page.goto("/es/journal");
    const seccion = page.getByRole("region", { name: "Tu cuenta" });
    await expect(seccion.getByText(`Has iniciado sesión como ${email}. Usas Iniciar sesión con Apple.`)).toBeVisible();
    await expect(seccion.getByText(/Ocultar mi correo/)).toBeVisible();
  } finally {
    await admin.auth.admin.deleteUser(data.user.id);
  }
});

import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  expect,
  insertReading,
  linkInEmailTo,
  readingsOf,
  sessionAccessToken,
  signIn,
  submitSignIn,
  test,
} from "./fixtures";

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

  // The journal sends the visitor to sign in and its API turns them away; the reading is untouched.
  await page.goto("/journal");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fjournal$/);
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
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fjournal$/);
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

/** The local account with this email, if any (read with the service role). */
async function userByEmail(admin: SupabaseClient, email: string) {
  const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw error;
  return data.users.find((user) => user.email === email) ?? null;
}

test("a new email account opens private pages only once its email is confirmed (#224)", async ({ page, admin }) => {
  const email = `new-reader-${randomUUID()}@example.com`;
  const password = `pw-${randomUUID()}`;
  try {
    // A private page sends the visitor to the sign-in page, which returns there.
    await page.goto("/journal");
    await expect(page).toHaveURL(/\/sign-in\?next=%2Fjournal$/);
    const form = page.getByRole("main");
    await form.getByRole("tab", { name: "Sign up", exact: true }).click();
    await form.getByRole("textbox", { name: "Email" }).fill(email);
    await form.getByLabel("Password").fill(password);
    await form.getByRole("button", { name: "Create account" }).click();
    await expect(form.getByRole("status")).toHaveText("Check your email for a confirmation link.");

    // The account exists, unconfirmed, and nobody is signed in.
    const created = await userByEmail(admin, email);
    expect(created, "account created").toBeTruthy();
    expect(created!.email_confirmed_at ?? null).toBeNull();
    await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);

    // Signing in before confirming says so, and offers the email again.
    await form.getByRole("tab", { name: "Sign in", exact: true }).click();
    await form.getByRole("textbox", { name: "Email" }).fill(email);
    await form.getByLabel("Password").fill(password);
    await form.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(form.getByRole("alert")).toHaveText("Please confirm your email first: open the link we sent you.");
    await expect(page).toHaveURL(/\/sign-in\?next=%2Fjournal$/);

    // The local stack allows another confirmation email after a second (max_frequency).
    await page.waitForTimeout(1_100);
    await form.getByRole("button", { name: "Send the email again" }).click();
    await expect(form.getByRole("status")).toHaveText(/we've sent the link again/);

    // The newest of the two links (the one sent again) confirms the email, signs the
    // reader in and returns to the journal, in this browser (PKCE).
    const link = await linkInEmailTo(email, /confirm/i, { count: 2 });
    await page.goto(link);
    await expect(page).toHaveURL(/\/journal$/);
    await expect(page.getByRole("heading", { level: 1, name: "Your journal" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
    expect((await userByEmail(admin, email))?.email_confirmed_at, "email confirmed").toBeTruthy();
  } finally {
    const user = await userByEmail(admin, email);
    if (user) await admin.auth.admin.deleteUser(user.id);
  }
});

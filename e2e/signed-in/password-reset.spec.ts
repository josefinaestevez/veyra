import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { expectNoA11yViolations } from "../axe";
import { expect, linkInEmailTo, openSignIn, signIn, submitSignIn, test } from "./fixtures";

/**
 * Password reset (#30), end to end against the local Supabase: the link is
 * asked for in the sign-in window, read from the local mail catcher and
 * opened in the same browser (PKCE keeps the code verifier there).
 */

const SENT =
  "If there's an account for that email, we've sent a link to reset your password. Open it in this browser within an hour.";
const EXPIRED_TITLE = "This link is invalid or has expired";

/** Opens the sign-in window and switches it to the reset view, with `email` typed first. */
async function openResetView(page: Page, email: string) {
  const dialog = await openSignIn(page);
  await dialog.getByRole("textbox", { name: "Email" }).fill(email);
  await dialog.getByRole("button", { name: "Forgot password?" }).click();
  await expect(dialog.getByRole("heading", { name: "Reset your password" })).toBeVisible();
  return dialog;
}

async function choosePassword(page: Page, password: string, confirmation = password) {
  await page.getByRole("textbox", { name: "New password", exact: true }).fill(password);
  await page.getByRole("textbox", { name: "Confirm new password", exact: true }).fill(confirmation);
  await page.getByRole("button", { name: "Save new password" }).click();
}

test("a reset link from the sign-in window sets a new password", async ({ page, account }) => {
  await page.goto("/");
  const dialog = await openResetView(page, account.email);

  // The email typed on the sign-in tab carries over, and focus moves to it.
  const email = dialog.getByRole("textbox", { name: "Email" });
  await expect(email).toHaveValue(account.email);
  await expect(email).toBeFocused();
  await expect(dialog.getByLabel("Password")).toHaveCount(0);

  await dialog.getByRole("button", { name: "Send reset link" }).click();
  await expect(dialog.getByRole("status")).toHaveText(SENT);

  // Same browser context: the callback needs the code verifier cookie.
  const link = await linkInEmailTo(account.email, /reset/i);
  await page.goto(link);
  await expect(page).toHaveURL(/\/auth\/reset-password$/);
  await expect(page.getByRole("heading", { level: 1, name: "Choose a new password" })).toBeVisible();
  await expectNoA11yViolations(page, "choose a new password");

  const newPassword = `new-${randomUUID()}`;
  await choosePassword(page, newPassword);
  const done = page.getByRole("heading", { level: 1, name: "Password changed" });
  await expect(done).toBeFocused();
  await expect(page.getByRole("link", { name: "Back to home" })).toBeVisible();
  await expectNoA11yViolations(page, "password changed");

  // The old password no longer signs in; the new one does.
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  const signInDialog = await submitSignIn(page, account.email, account.password);
  await expect(signInDialog.getByRole("alert")).toHaveText("That email and password don't match. Please try again.");
  await signInDialog.getByRole("button", { name: "Close" }).click();
  await signIn(page, { ...account, password: newPassword });

  // The link works once: opened again, it lands on the expired state.
  await page.goto(link);
  await expect(page).toHaveURL(/\/auth\/reset-password\?auth_error=1(#.*)?$/);
  await expect(page.getByRole("heading", { level: 1, name: EXPIRED_TITLE })).toBeVisible();
});

test("an email without an account gets the same message", async ({ page }) => {
  await page.goto("/");
  const dialog = await openResetView(page, `nobody-${randomUUID()}@example.com`);
  await dialog.getByRole("button", { name: "Send reset link" }).click();
  await expect(dialog.getByRole("status")).toHaveText(SENT);
  await expect(dialog.getByRole("alert")).toHaveCount(0);

  // Back to sign in keeps the email and moves focus to it.
  await dialog.getByRole("button", { name: "Back to sign in" }).click();
  await expect(dialog.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "Email" })).toBeFocused();
  await expect(dialog.getByRole("status")).toHaveCount(0);
});

test("an invalid or expired link lands on the expired state, which asks for a new one", async ({ page }) => {
  await page.goto(`/auth/callback?code=${randomUUID()}&next=${encodeURIComponent("/auth/reset-password")}`);
  await expect(page).toHaveURL(/\/auth\/reset-password\?auth_error=1(#.*)?$/);
  await expect(page.getByRole("heading", { level: 1, name: EXPIRED_TITLE })).toBeVisible();

  // What Supabase sends back for a link that expired or was already used.
  await page.goto(
    `/auth/callback?next=${encodeURIComponent("/auth/reset-password")}&error=access_denied&error_code=otp_expired`,
  );
  await expect(page).toHaveURL(/\/auth\/reset-password\?auth_error=1(#.*)?$/);
  await expect(page.getByRole("heading", { level: 1, name: EXPIRED_TITLE })).toBeVisible();

  await page.getByRole("button", { name: "Send a new link" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Reset your password" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Send reset link" })).toBeVisible();
});

test("the new password form checks the confirmation, the length and the old password", async ({ page, account }) => {
  await page.goto("/");
  await signIn(page, account);
  await page.goto("/auth/reset-password");
  await expect(page.getByRole("heading", { level: 1, name: "Choose a new password" })).toBeVisible();

  await choosePassword(page, "a-new-password", "a-different-password");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "The passwords don't match. Check that both are the same.",
  );

  await choosePassword(page, "short");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("Your password needs at least 6 characters.");

  await choosePassword(page, account.password);
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "That's your current password. Please choose a different one.",
  );

  await expect(page.getByRole("heading", { level: 1, name: "Choose a new password" })).toBeVisible();
});

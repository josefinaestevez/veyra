import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { switchLanguage } from "./helpers";

/**
 * The browser talks to Supabase Auth directly, at the dummy URL set in
 * playwright.config.ts, so these tests fake its answers by intercepting it.
 */
const AUTH_URL = "http://127.0.0.1:54399/auth/v1";

/** Answers like Supabase Auth does on an error (API version 2024-01-01: `code` in the body). */
async function failAuth(page: Page, path: string, status: number, code: string, msg: string) {
  await page.route(`${AUTH_URL}/${path}**`, (route) =>
    route.fulfill({
      status,
      contentType: "application/json",
      headers: { "x-supabase-api-version": "2024-01-01" },
      body: JSON.stringify({ code, error_code: code, msg }),
    })
  );
}

/**
 * Supabase's answer to a sign-up with "Confirm email" on: a user but no
 * session yet. `identities` is empty for an email a confirmed account already
 * has (a stand-in user, and no email is sent), and has one entry otherwise.
 */
function unconfirmedSignUp({ existing = false } = {}) {
  const id = "00000000-0000-0000-0000-000000000001";
  return {
    status: 200,
    contentType: "application/json",
    headers: { "x-supabase-api-version": "2024-01-01" },
    body: JSON.stringify({
      id,
      aud: "authenticated",
      role: "",
      email: "reader@example.com",
      app_metadata: { provider: "email", providers: ["email"] },
      user_metadata: {},
      identities: existing
        ? []
        : [{ id, user_id: id, identity_id: id, provider: "email", identity_data: { email: "reader@example.com" } }],
      created_at: "2026-01-01T00:00:00Z",
      confirmation_sent_at: "2026-01-01T00:00:00Z",
    }),
  };
}

/** Answers the "send the email again" request, keeping what was asked for. */
async function fakeResend(page: Page) {
  const sent: { body: { email?: string; type?: string }; redirectTo: string | null }[] = [];
  await page.route(`${AUTH_URL}/resend**`, (route) => {
    sent.push({
      body: route.request().postDataJSON(),
      redirectTo: new URL(route.request().url()).searchParams.get("redirect_to"),
    });
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "x-supabase-api-version": "2024-01-01" },
      body: "{}",
    });
  });
  return sent;
}

async function openSignIn(page: Page, buttonName = "Sign in") {
  await page.getByRole("button", { name: buttonName, exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  return dialog;
}

test("a failed sign-in shows a friendly message, not the provider's", async ({ page }) => {
  await failAuth(page, "token", 400, "invalid_credentials", "Invalid login credentials");
  await page.goto("/");

  const dialog = await openSignIn(page);
  await dialog.getByRole("tab", { name: "Sign in", exact: true }).click();
  await dialog.getByRole("textbox", { name: "Email" }).fill("reader@example.com");
  await dialog.getByLabel("Password").fill("wrong-password");
  await dialog.getByRole("button", { name: "Sign in", exact: true }).click();

  await expect(dialog.getByRole("alert")).toHaveText("That email and password don't match. Please try again.");
  await expect(dialog.getByText("Invalid login credentials")).toHaveCount(0);
});

test("the sign-up and sign-in switch is a tab list that works with the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  const dialog = page.getByRole("dialog");
  const signUp = dialog.getByRole("tab", { name: "Sign up", exact: true });
  const signIn = dialog.getByRole("tab", { name: "Sign in", exact: true });

  await expect(dialog.getByRole("tablist", { name: "Account" })).toBeVisible();
  // From the header it opens on sign-in, as the button says.
  await expect(signIn).toHaveAttribute("aria-selected", "true");
  await expect(dialog).toHaveAccessibleName("Welcome back");

  await signIn.focus();
  await page.keyboard.press("ArrowRight");
  await expect(signUp).toBeFocused();
  await expect(dialog.getByRole("tabpanel", { name: "Sign up" })).toBeVisible();
  await expect(dialog).toHaveAccessibleName("Create your account");

  await page.keyboard.press("ArrowRight");
  await expect(signIn).toBeFocused();
  await expect(signIn).toHaveAttribute("aria-selected", "true");
  await expect(dialog.getByRole("tabpanel", { name: "Sign in" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Forgot password?" })).toBeVisible();

  // Only the selected tab is in the Tab order; Home goes back to the first.
  await expect(signUp).toHaveAttribute("tabindex", "-1");
  await page.keyboard.press("Home");
  await expect(signUp).toBeFocused();
  await expect(signUp).toHaveAttribute("aria-selected", "true");
});

test("auth errors follow the UI language", async ({ page }) => {
  await failAuth(page, "signup", 429, "over_email_send_rate_limit", "email rate limit exceeded");
  await page.goto("/");
  await switchLanguage(page, "es");
  await expect(page).toHaveURL(/\/es$/);

  const dialog = await openSignIn(page, "Iniciar sesión");
  await dialog.getByRole("tab", { name: "Crear cuenta", exact: true }).click();
  await dialog.getByRole("textbox", { name: "Correo electrónico" }).fill("reader@example.com");
  await dialog.getByLabel("Contraseña").fill("a-long-password");
  await dialog.getByRole("button", { name: "Crear cuenta", exact: true }).click();

  await expect(dialog.getByRole("alert")).toHaveText(
    "Hemos enviado demasiados correos a esta dirección. Espera unos minutos e inténtalo de nuevo."
  );
});

test("sign-up asks the reader to confirm by email, through the auth callback", async ({ page }) => {
  let redirectTo: string | null = null;
  await page.route(`${AUTH_URL}/signup**`, (route) => {
    redirectTo = new URL(route.request().url()).searchParams.get("redirect_to");
    // Email confirmation on: a user but no session yet.
    return route.fulfill(unconfirmedSignUp());
  });
  await page.goto("/cards?q=fool");

  const dialog = await openSignIn(page);
  await dialog.getByRole("tab", { name: "Sign up", exact: true }).click();
  await dialog.getByRole("textbox", { name: "Email" }).fill("reader@example.com");
  await dialog.getByLabel("Password").fill("a-long-password");
  await dialog.getByRole("button", { name: "Create account" }).click();

  await expect(dialog.getByRole("status")).toHaveText("Check your email for a confirmation link.");
  await expect(dialog.getByRole("alert")).toHaveCount(0);

  const callback = new URL(redirectTo!);
  expect(callback.pathname).toBe("/auth/callback");
  expect(callback.searchParams.get("next")).toBe("/cards?q=fool");

  // The email can be sent again, with a link that returns to the same page (#224).
  const resent = await fakeResend(page);
  await dialog.getByRole("button", { name: "Send the email again" }).click();
  await expect(dialog.getByRole("status")).toHaveText(
    "If this email is waiting to be confirmed, we've sent the link again. It can take a few minutes, so check your spam folder too."
  );
  expect(resent).toHaveLength(1);
  expect(resent[0].body).toMatchObject({ email: "reader@example.com", type: "signup" });
  const resentCallback = new URL(resent[0].redirectTo!);
  expect(resentCallback.pathname).toBe("/auth/callback");
  expect(resentCallback.searchParams.get("next")).toBe("/cards?q=fool");

  // Not for another address: changing the email hides it.
  await dialog.getByRole("textbox", { name: "Email" }).fill("someone@example.com");
  await expect(dialog.getByRole("button", { name: "Send the email again" })).toHaveCount(0);
});

test("signing up with an email that a confirmed account has says so, as Supabase hides it", async ({ page }) => {
  await page.route(`${AUTH_URL}/signup**`, (route) => route.fulfill(unconfirmedSignUp({ existing: true })));
  await page.goto("/");

  const dialog = await openSignIn(page);
  await dialog.getByRole("tab", { name: "Sign up", exact: true }).click();
  await dialog.getByRole("textbox", { name: "Email" }).fill("reader@example.com");
  await dialog.getByLabel("Password").fill("a-long-password");
  await dialog.getByRole("button", { name: "Create account" }).click();

  await expect(dialog.getByRole("alert")).toHaveText(
    "There's already an account with this email. Try signing in instead."
  );
  await expect(dialog.getByRole("status")).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: "Send the email again" })).toHaveCount(0);
});

test("signing in before confirming the email says so in Spanish, and sends the link again to the same page", async ({
  page,
}) => {
  await failAuth(page, "token", 400, "email_not_confirmed", "Email not confirmed");
  const resent = await fakeResend(page);
  await page.goto("/es/cards?q=fool");

  const dialog = await openSignIn(page, "Iniciar sesión");
  await dialog.getByRole("tab", { name: "Iniciar sesión", exact: true }).click();
  await dialog.getByRole("textbox", { name: "Correo electrónico" }).fill("reader@example.com");
  await dialog.getByLabel("Contraseña").fill("a-long-password");
  await dialog.getByRole("button", { name: "Iniciar sesión", exact: true }).click();

  await expect(dialog.getByRole("alert")).toHaveText(
    "Primero confirma tu correo: abre el enlace que te hemos enviado."
  );
  await dialog.getByRole("button", { name: "Enviar el correo de nuevo" }).click();
  await expect(dialog.getByRole("status")).toHaveText(
    "Si este correo está pendiente de confirmar, te hemos enviado el enlace de nuevo. Puede tardar unos minutos, así que revisa también la carpeta de spam."
  );
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  expect(resent).toHaveLength(1);
  expect(resent[0].body).toMatchObject({ email: "reader@example.com", type: "signup" });
  const callback = new URL(resent[0].redirectTo!);
  expect(callback.pathname).toBe("/auth/callback");
  expect(callback.searchParams.get("next")).toBe("/es/cards?q=fool");
});

test("on a Spanish page the confirmation link still goes through /auth/callback and returns to the /es page", async ({
  page,
}) => {
  let redirectTo: string | null = null;
  await page.route(`${AUTH_URL}/signup**`, (route) => {
    redirectTo = new URL(route.request().url()).searchParams.get("redirect_to");
    return route.fulfill(unconfirmedSignUp());
  });
  await page.goto("/es/cards?q=fool");

  const dialog = await openSignIn(page, "Iniciar sesión");
  await dialog.getByRole("tab", { name: "Crear cuenta", exact: true }).click();
  await dialog.getByRole("textbox", { name: "Correo electrónico" }).fill("reader@example.com");
  await dialog.getByLabel("Contraseña").fill("a-long-password");
  await dialog.getByRole("button", { name: "Crear cuenta", exact: true }).click();
  await expect(dialog.getByRole("status")).toBeVisible();

  const callback = new URL(redirectTo!);
  expect(callback.pathname).toBe("/auth/callback");
  expect(callback.searchParams.get("next")).toBe("/es/cards?q=fool");
});

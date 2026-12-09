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
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "x-supabase-api-version": "2024-01-01" },
      body: JSON.stringify({
        id: "00000000-0000-0000-0000-000000000001",
        aud: "authenticated",
        role: "",
        email: "reader@example.com",
        app_metadata: { provider: "email", providers: ["email"] },
        user_metadata: {},
        identities: [],
        created_at: "2026-01-01T00:00:00Z",
        confirmation_sent_at: "2026-01-01T00:00:00Z",
      }),
    });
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
});

test("on a Spanish page the confirmation link still goes through /auth/callback and returns to the /es page", async ({
  page,
}) => {
  let redirectTo: string | null = null;
  await page.route(`${AUTH_URL}/signup**`, (route) => {
    redirectTo = new URL(route.request().url()).searchParams.get("redirect_to");
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "x-supabase-api-version": "2024-01-01" },
      body: JSON.stringify({
        id: "00000000-0000-0000-0000-000000000001",
        aud: "authenticated",
        role: "",
        email: "reader@example.com",
        app_metadata: { provider: "email", providers: ["email"] },
        user_metadata: {},
        identities: [],
        created_at: "2026-01-01T00:00:00Z",
        confirmation_sent_at: "2026-01-01T00:00:00Z",
      }),
    });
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

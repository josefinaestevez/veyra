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
    }),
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
  await dialog.getByRole("button", { name: "Sign In", exact: true }).click();
  await dialog.getByRole("textbox", { name: "Email" }).fill("reader@example.com");
  await dialog.getByLabel("Password").fill("wrong-password");
  await dialog.getByRole("button", { name: "Sign in", exact: true }).click();

  await expect(dialog.getByRole("alert")).toHaveText(
    "That email and password don't match. Please try again.",
  );
  await expect(dialog.getByText("Invalid login credentials")).toHaveCount(0);
});

test("auth errors follow the UI language", async ({ page }) => {
  await failAuth(page, "signup", 429, "over_email_send_rate_limit", "email rate limit exceeded");
  await page.goto("/");
  await switchLanguage(page, "es");

  const dialog = await openSignIn(page, "Iniciar sesión");
  await dialog.getByRole("textbox", { name: "Correo electrónico" }).fill("reader@example.com");
  await dialog.getByLabel("Contraseña").fill("a-long-password");
  // The sign-up tab and the submit button are both "Crear cuenta": submit with Enter.
  await dialog.getByLabel("Contraseña").press("Enter");

  await expect(dialog.getByRole("alert")).toHaveText(
    "Enviamos demasiados correos a esta dirección. Espera unos minutos e inténtalo de nuevo.",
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
  await page.goto("/the-tarot?q=fool");

  const dialog = await openSignIn(page);
  await dialog.getByRole("textbox", { name: "Email" }).fill("reader@example.com");
  await dialog.getByLabel("Password").fill("a-long-password");
  await dialog.getByRole("button", { name: "Create account" }).click();

  await expect(dialog.getByRole("status")).toHaveText(
    "Check your email for a confirmation link.",
  );
  await expect(dialog.getByRole("alert")).toHaveCount(0);

  const callback = new URL(redirectTo!);
  expect(callback.pathname).toBe("/auth/callback");
  expect(callback.searchParams.get("next")).toBe("/the-tarot?q=fool");
});

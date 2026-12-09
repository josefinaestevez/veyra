import { test, expect } from "./fixtures";

/** The privacy page (#87): linked from the footer and the sign-up form, in both languages. */

const UI = {
  en: { locale: "en-US", title: "Privacy", signIn: "Sign in", signUp: "Sign up", note: "privacy note" },
  es: {
    locale: "es-ES",
    title: "Privacidad",
    signIn: "Iniciar sesión",
    signUp: "Crear cuenta",

    note: "nota de privacidad",
  },
} as const;

for (const language of ["en", "es"] as const) {
  test.describe(`privacy page (${language})`, () => {
    const ui = UI[language];
    test.use({ locale: ui.locale });
    // Spanish pages live under /es.
    const prefix = language === "es" ? "/es" : "";

    test("the footer links to it and it has one h1 and sections", async ({ page }) => {
      await page.goto(`${prefix}/cards`);
      await page.getByRole("contentinfo").getByRole("link", { name: ui.title }).click();
      await expect(page).toHaveURL(new RegExp(`${prefix}/privacy$`));
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1, name: ui.title })).toBeVisible();
      await expect(page.getByRole("main").getByRole("heading", { level: 2 })).not.toHaveCount(0);
    });

    test("the sign-up form links to it", async ({ page }) => {
      await page.goto(`${prefix}/cards`);
      await page.getByRole("banner").getByRole("button", { name: ui.signIn, exact: true }).click();
      const dialog = page.getByRole("dialog");
      await dialog.getByRole("tab", { name: ui.signUp, exact: true }).click();
      await dialog.getByRole("link", { name: ui.note }).click();
      await expect(page).toHaveURL(new RegExp(`${prefix}/privacy$`));
      await expect(page.getByRole("dialog")).toHaveCount(0);
    });
  });
}

test("pages are served with the basic security headers", async ({ request }) => {
  for (const path of ["/", "/privacy", "/cards/the-fool"]) {
    const headers = (await request.get(path)).headers();
    expect(headers["x-content-type-options"], path).toBe("nosniff");
    expect(headers["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"], path).toBe("camera=(), microphone=(), geolocation=()");
    expect(headers["x-frame-options"], path).toBe("DENY");
  }
});

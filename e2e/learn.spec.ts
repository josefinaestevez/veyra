import { test, expect } from "./fixtures";
import { LESSONS, PHASES, getLesson } from "@/constants/lessons";
import { switchLanguage } from "./helpers";

const [first, oneCard] = LESSONS;
const threeCards = getLesson("reading-three-cards")!;

test("browse the lessons, read one and move between them", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Learn" }).click();
  await expect(page).toHaveURL(/\/learn$/);
  await expect(page.getByRole("heading", { level: 1, name: "Learn" })).toBeVisible();
  await expect(page.locator('main a[href^="/learn/"]')).toHaveCount(LESSONS.length);
  // The course, phase by phase, saying which phase is open to everyone.
  for (const phase of PHASES) {
    await expect(page.getByRole("heading", { level: 2, name: phase.en.title })).toBeVisible();
  }
  await expect(page.getByText("Phase 1 · Open to everyone")).toBeVisible();
  await expect(page.getByText("Phase 3 · With an account")).toBeVisible();

  await page.getByRole("link", { name: new RegExp(first.en.title) }).click();
  await expect(page).toHaveURL(new RegExp(`/learn/${first.id}$`));
  await expect(page.getByRole("heading", { level: 1, name: first.en.title })).toBeVisible();
  for (const section of first.en.sections) {
    await expect(page.getByRole("heading", { level: 2, name: section.heading })).toBeVisible();
  }
  await expect(page.getByRole("heading", { level: 2, name: "To take with you" })).toBeVisible();
  await expect(page.getByText(first.en.prompts[0])).toBeVisible();

  // The first lesson has no previous one; the next link goes on.
  const pager = page.getByRole("navigation", { name: "Lessons" });
  await expect(pager.getByRole("link")).toHaveCount(1);
  await pager.getByRole("link", { name: new RegExp(oneCard.en.title) }).click();
  await expect(page.getByRole("heading", { level: 1, name: oneCard.en.title })).toBeVisible();
  await expect(page.getByText("Phase 1 · First steps · Lesson 2")).toBeVisible();

  // Cards named in the lesson link to their pages.
  await page.getByRole("main").getByRole("link", { name: "The Fool", exact: true }).click();
  await expect(page).toHaveURL(/\/cards\/the-fool$/);
});

test("the lessons follow the selected language", async ({ page }) => {
  await page.goto(`/learn/${threeCards.id}`);
  await expect(page.getByRole("heading", { level: 1, name: threeCards.en.title })).toBeVisible();
  // Its "Try it" link opens a three-card reflection.
  await expect(page.getByRole("link", { name: "Try it: Reflection" })).toHaveAttribute(
    "href",
    "/reading?type=reflection"
  );

  await switchLanguage(page, "es");
  await expect(page.getByRole("heading", { level: 1, name: threeCards.es.title })).toBeVisible();
  await expect(page.getByText("Fase 1 · Primeros pasos · Lección 3")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Para llevarte" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Pruébalo: Reflexión" })).toHaveAttribute(
    "href",
    "/es/reading?type=reflection"
  );
  await expect(page).toHaveTitle(`${threeCards.es.title} · Aprender · Lucero Tarot`);

  await page.getByRole("link", { name: "← Todas las lecciones" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Aprender" })).toBeVisible();
});

test("an unknown lesson shows a not-found page with a way back", async ({ page }) => {
  const response = await page.goto("/learn/no-such-lesson");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Lesson not found." })).toBeVisible();
  await page.getByRole("link", { name: "← All lessons" }).click();
  await expect(page).toHaveURL(/\/learn$/);
});

test("signed out, the lessons offer to save progress with a sign-in button", async ({ page }) => {
  await page.goto("/learn");
  await expect(page.getByText("Sign in to save your progress.")).toBeVisible();
  await expect(page.getByText("Done")).toHaveCount(0);

  await page.goto(`/learn/${first.id}`);
  await expect(page.getByRole("button", { name: "Mark as done" })).toHaveCount(0);
  await page.getByRole("main").getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await switchLanguage(page, "es");
  await expect(page.getByText("Inicia sesión para guardar tu progreso.")).toBeVisible();
});

test("signed out, locked lessons say so in the list and send the visitor to sign in", async ({ page }) => {
  const locked = getLesson("the-suit-of-wands")!;
  await page.goto("/learn");
  const link = page.getByRole("link", { name: new RegExp(locked.en.title) });
  await expect(link.getByText("Sign in to open")).toBeVisible();
  await expect(page.getByRole("link", { name: new RegExp(first.en.title) }).getByText("Sign in to open")).toHaveCount(
    0
  );

  await link.click();
  await expect(page).toHaveURL((url) => url.pathname === "/sign-in");
  expect(new URL(page.url()).searchParams.get("next")).toBe(`/learn/${locked.id}`);
  await expect(page.getByText(locked.en.sections[0].paragraphs[0])).toHaveCount(0);

  await page.goto(`/es/learn/${locked.id}`);
  await expect(page).toHaveURL((url) => url.pathname === "/es/sign-in");
});

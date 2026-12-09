import { test, expect } from "./fixtures";
import { LESSONS } from "@/constants/lessons";
import { switchLanguage } from "./helpers";

const [first, journey, , threeCards] = LESSONS;

test("browse the lessons, read one and move between them", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Learn" }).click();
  await expect(page).toHaveURL(/\/learn$/);
  await expect(page.getByRole("heading", { level: 1, name: "Learn" })).toBeVisible();
  await expect(page.locator('main a[href^="/learn/"]')).toHaveCount(LESSONS.length);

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
  await pager.getByRole("link", { name: new RegExp(journey.en.title) }).click();
  await expect(page.getByRole("heading", { level: 1, name: journey.en.title })).toBeVisible();

  // Cards named in the lesson link to their pages.
  await page.getByRole("main").getByRole("link", { name: "The Fool", exact: true }).click();
  await expect(page).toHaveURL(/\/the-tarot\/the-fool$/);
});

test("the lessons follow the selected language", async ({ page }) => {
  await page.goto(`/learn/${threeCards.id}`);
  await expect(page.getByRole("heading", { level: 1, name: threeCards.en.title })).toBeVisible();
  await expect(page.getByRole("link", { name: "Start a reading" })).toHaveAttribute("href", "/reading");

  await switchLanguage(page, "es");
  await expect(page.getByRole("heading", { level: 1, name: threeCards.es.title })).toBeVisible();
  await expect(page.getByText("Lección 4")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Para llevarte" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Empezar una lectura" })).toBeVisible();
  await expect(page).toHaveTitle(`${threeCards.es.title} · Aprender · Veyra`);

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

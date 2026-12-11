import { LESSONS, getLesson } from "@/constants/lessons";
import { expectNoA11yViolations } from "../axe";
import { switchLanguage } from "../helpers";
import { expect, signIn, test } from "./fixtures";
import type { SupabaseClient } from "@supabase/supabase-js";

const [first, second] = LESSONS;

async function doneLessons(admin: SupabaseClient, userId: string): Promise<string[]> {
  const { data, error } = await admin.from("lesson_progress").select("lesson_id").eq("user_id", userId);
  if (error) throw error;
  return (data ?? []).map((row: { lesson_id: string }) => row.lesson_id).sort();
}

test("a lesson is marked as done, kept across visits and shown in the list, and can be undone", async ({
  page,
  admin,
  account,
}) => {
  await page.goto("/");
  await signIn(page, account);

  await page.goto(`/learn/${first.id}`);
  // A toggle with one name: only its pressed state changes.
  const mark = page.getByRole("button", { name: "Mark as done", pressed: false });
  await expect(mark).toBeVisible();
  await expectNoA11yViolations(page, "lesson, signed in");

  await mark.click();
  const done = page.getByRole("button", { name: "Mark as done", pressed: true });
  await expect(done).toBeVisible();
  await expect.poll(() => doneLessons(admin, account.id)).toEqual([first.id]);

  // It is still done after a reload, and in the list, with the count.
  await page.reload();
  await expect(done).toBeVisible();
  await page.goto("/learn");
  await expect(page.getByText(`1 of ${LESSONS.length} lessons done`)).toBeVisible();
  await expect(page.getByRole("link", { name: new RegExp(first.en.title) }).getByText("Done")).toBeVisible();
  await expect(page.getByRole("link", { name: new RegExp(second.en.title) }).getByText("Done")).toHaveCount(0);
  await expectNoA11yViolations(page, "lessons, signed in");

  // And in Spanish, from the same data.
  await switchLanguage(page, "es");
  await expect(page.getByText(`1 de ${LESSONS.length} lecciones hechas`)).toBeVisible();
  await switchLanguage(page, "en");

  // Undo.
  await page.goto(`/learn/${first.id}`);
  await page.getByRole("button", { name: "Mark as done", pressed: true }).click();
  await expect(page.getByRole("button", { name: "Mark as done", pressed: false })).toBeVisible();
  await expect.poll(() => doneLessons(admin, account.id)).toEqual([]);
});

test("progress belongs to the signed-in reader, and signing out hides it", async ({ page, admin, account }) => {
  const { error } = await admin.from("lesson_progress").insert({ user_id: account.id, lesson_id: second.id });
  if (error) throw error;

  await page.goto("/");
  await signIn(page, account);
  await page.goto("/learn");
  await expect(page.getByText(`1 of ${LESSONS.length} lessons done`)).toBeVisible();

  await page.getByRole("banner").getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByText("Sign in to save your progress.")).toBeVisible();
  await expect(page.getByText(/lessons done/)).toHaveCount(0);
});

test("a change that can't be saved is undone and says so", async ({ page, admin, account }) => {
  await page.goto("/");
  await signIn(page, account);
  await page.route(`**/api/lesson-progress/${first.id}`, (route) =>
    route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: "x" }) })
  );

  await page.goto(`/learn/${first.id}`);
  await page.getByRole("button", { name: "Mark as done" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "We couldn't save your progress. Please try again."
  );
  await expect(page.getByRole("button", { name: "Mark as done", pressed: false })).toBeVisible();
  expect(await doneLessons(admin, account.id)).toEqual([]);

  // The error belongs to that lesson: moving on to the next one (same page session) doesn't show it.
  await page
    .getByRole("navigation", { name: "Lessons" })
    .getByRole("link", { name: new RegExp(second.en.title) })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: second.en.title })).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark as done" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
});

test("when the progress can't be loaded, the reader can try again", async ({ page, account }) => {
  await page.goto("/");
  await signIn(page, account);
  let fail = true;
  await page.route("**/api/lesson-progress", (route) =>
    fail
      ? route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: "x" }) })
      : route.continue()
  );

  await page.goto(`/learn/${first.id}`);
  const alert = page.getByRole("main").getByRole("alert");
  await expect(alert).toContainText("We couldn't load your progress.");
  fail = false;
  await alert.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("button", { name: "Mark as done" })).toBeVisible();
});

test("a signed-out visitor sees the locked lessons, is sent to sign in, then lands on the lesson", async ({
  page,
  account,
}) => {
  const locked = getLesson("the-suit-of-cups")!;

  // The list shows every lesson; locked ones say so while signed out.
  await page.goto("/learn");
  const link = page.getByRole("link", { name: new RegExp(locked.en.title) });
  await expect(link.getByText("Sign in to open")).toBeVisible();
  await expect(page.getByRole("link", { name: new RegExp(first.en.title) }).getByText("Sign in to open")).toHaveCount(
    0
  );

  await link.click();
  await expect(page).toHaveURL((url) => url.pathname === "/sign-in");
  await expect(page.getByText(locked.en.sections[0].paragraphs[0])).toHaveCount(0);

  const main = page.getByRole("main");
  await main.getByRole("textbox", { name: "Email" }).fill(account.email);
  await main.getByLabel("Password").fill(account.password);
  await main.getByRole("button", { name: "Sign in", exact: true }).click();

  await expect(page).toHaveURL(new RegExp(`/learn/${locked.id}$`));
  await expect(page.getByRole("heading", { level: 1, name: locked.en.title })).toBeVisible();

  // Signed in, the list no longer asks.
  await page.goto("/learn");
  await expect(page.getByText(`0 of ${LESSONS.length} lessons done`)).toBeVisible();
  await expect(page.getByText("Sign in to open")).toHaveCount(0);

  // A lesson whose Try it opens the reading menu, not one reading type.
  await page.goto("/learn/choosing-a-reading");
  await expect(page.getByRole("link", { name: "Start a reading" })).toHaveAttribute("href", "/reading");

  // Signing out on a locked lesson leaves it for the sign-in page.
  await page.goto(`/learn/${locked.id}`);
  await expect(page.getByRole("heading", { level: 1, name: locked.en.title })).toBeVisible();
  await page.getByRole("banner").getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/sign-in");
});

test("a signed-out visitor to a Spanish locked lesson goes to the Spanish sign-in page", async ({ page }) => {
  await page.goto("/es/learn/the-court-cards");
  await expect(page).toHaveURL((url) => url.pathname === "/es/sign-in");
  // The open phase stays open.
  await page.goto("/es/learn/what-tarot-is");
  await expect(page.getByRole("heading", { level: 1, name: getLesson("what-tarot-is")!.es.title })).toBeVisible();
});

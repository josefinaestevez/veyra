import type { Page } from "@playwright/test";
import {
  EMAIL_PENDING_TTL_MS,
  OAUTH_PENDING_TTL_MS,
  PENDING_READING_KEY,
  bindPendingReading,
  storePendingReading,
  type PendingReadingStorage,
} from "@/lib/pending-reading";
import type { SaveReadingRequest } from "@/types";
import { FAKE_READING, fakeReading } from "../fixtures";
import { revealAllCards } from "../helpers";
import { expect, readingsOf, signIn, submitSignIn, test } from "./fixtures";

/**
 * "Save to journal" while signed out. Signing in with email and password stays
 * on the page; Google sign-in and the email confirmation link leave it, so the
 * reading is kept in Web Storage and the page comes back with `?resume=<code>`.
 * Google can't run here, so those tests store the entry the page would have
 * kept and open the return URL directly (lib/pending-reading has the unit
 * tests for each case).
 */

const text = FAKE_READING.en;
const CARD_IDS = ["the-fool", "the-magician", "the-high-priestess"];
const SAVE: SaveReadingRequest = {
  cardIds: CARD_IDS,
  intention: "What do I need to let go of?",
  reading: fakeReading({ cardIds: CARD_IDS, language: "en", intention: null }),
};

/** The stored entry, built with the app's own code. */
function entry(via: "oauth" | "email", nonce: string, boundTo?: string): string {
  const data = new Map<string, string>();
  const storage: PendingReadingStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
  storePendingReading(storage, SAVE, {
    now: Date.now(),
    nonce,
    ttlMs: via === "oauth" ? OAUTH_PENDING_TTL_MS : EMAIL_PENDING_TTL_MS,
    anyUser: via === "oauth",
  });
  if (boundTo) bindPendingReading(storage, nonce, boundTo);
  return data.get(PENDING_READING_KEY)!;
}

async function keep(page: Page, store: "sessionStorage" | "localStorage", value: string) {
  await page.evaluate(
    ([store, key, value]) => window[store as "localStorage"].setItem(key, value),
    [store, PENDING_READING_KEY, value],
  );
}

async function keptEntries(page: Page) {
  return page.evaluate(
    (key) => [sessionStorage.getItem(key), localStorage.getItem(key)].filter((v) => v !== null),
    PENDING_READING_KEY,
  );
}

/** Counts the save requests the page sends. */
function countSaves(page: Page) {
  const saves = { count: 0 };
  page.on("request", (request) => {
    if (request.method() === "POST" && new URL(request.url()).pathname === "/api/readings") saves.count++;
  });
  return saves;
}

const readingHeading = (page: Page) => page.getByRole("heading", { level: 1, name: text.title });
const saved = (page: Page) => page.getByText("✦ Saved to your journal");

test("save while signed out, then sign in with email and password: saved once, for that account", async ({
  page,
  gemini,
  admin,
  account,
}) => {
  const saves = countSaves(page);
  await page.goto("/reading");
  await page.getByRole("button", { name: /Open reading/ }).click();
  await revealAllCards(page, 3);
  await page.getByRole("button", { name: "Get My Reading" }).click();
  await expect(readingHeading(page)).toBeVisible();
  const { cardIds } = gemini.readingRequests[0];

  await page.getByRole("button", { name: "Save to journal" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Sign In", exact: true }).click();
  await dialog.getByRole("textbox", { name: "Email" }).fill(account.email);
  await dialog.getByLabel("Password").fill(account.password);
  await dialog.getByRole("button", { name: "Sign in", exact: true }).click();

  await expect(dialog).toBeHidden();
  await expect(saved(page)).toBeVisible();

  const rows = await readingsOf(admin, account.id);
  expect(rows).toHaveLength(1);
  expect(rows[0].user_id).toBe(account.id);
  expect(rows[0].intention).toBeNull();
  expect(rows[0].drawn_cards.map(({ card }) => card.id)).toEqual(cardIds);
  expect(rows[0].reading.title).toBe(text.title);
  expect(saves.count).toBe(1);
  expect(await keptEntries(page)).toEqual([]);
});

test("back from a sign-in that left the page, the kept reading is saved once and a reload doesn't save it again", async ({
  page,
  admin,
  account,
}) => {
  const saves = countSaves(page);
  await page.goto("/");
  await signIn(page, account);
  await keep(page, "sessionStorage", entry("oauth", "code-google"));

  await page.goto("/reading?resume=code-google");
  await expect(readingHeading(page)).toBeVisible();
  await expect(saved(page)).toBeVisible();
  // The one-time code is used up.
  await expect(page).toHaveURL(/\/reading$/);
  expect(await keptEntries(page)).toEqual([]);

  await page.reload();
  await expect(page.getByRole("button", { name: /Open reading/ })).toBeVisible();
  const rows = await readingsOf(admin, account.id);
  expect(rows).toHaveLength(1);
  expect(rows[0].intention).toBe(SAVE.intention);
  expect(rows[0].drawn_cards.map(({ card }) => card.id)).toEqual(CARD_IDS);
  expect(saves.count).toBe(1);
});

test("a save that failed after returning survives a reload and is saved by Try again", async ({
  page,
  admin,
  account,
}) => {
  const saves = countSaves(page);
  await page.goto("/");
  await signIn(page, account);
  await keep(page, "sessionStorage", entry("oauth", "code-retry"));
  await page.route("**/api/readings", (route) => route.fulfill({ status: 500, body: "{}" }), { times: 1 });

  await page.goto("/reading?resume=code-retry");
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "We couldn't save your reading. Please try again.",
  );
  expect(saves.count).toBe(1);

  // Still there after a reload, and not sent again on its own.
  await page.reload();
  await expect(readingHeading(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Save to journal" })).toBeVisible();
  expect(saves.count).toBe(1);
  expect(await readingsOf(admin, account.id)).toHaveLength(0);

  await page.getByRole("button", { name: "Save to journal" }).click();
  await expect(saved(page)).toBeVisible();
  expect(await readingsOf(admin, account.id)).toHaveLength(1);
  expect(saves.count).toBe(2);
  expect(await keptEntries(page)).toEqual([]);
});

test("the email confirmation tab saves a reading kept for its account, but not one kept for another", async ({
  page,
  admin,
  account,
}) => {
  const saves = countSaves(page);
  await page.goto("/");
  await signIn(page, account);

  // Kept for someone else's sign-up: shown, never saved on its own.
  await keep(page, "localStorage", entry("email", "code-other", "00000000-0000-4000-8000-000000000000"));
  await page.goto("/reading?resume=code-other");
  await expect(readingHeading(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Save to journal" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(saves.count).toBe(0);

  // Starting a new reading forgets it.
  await page.getByRole("button", { name: "Start a New Reading" }).click();
  expect(await keptEntries(page)).toEqual([]);

  // Kept for this account's sign-up (localStorage, as a new tab would find it).
  await keep(page, "localStorage", entry("email", "code-mine", account.id));
  await page.goto("/reading?resume=code-mine");
  await expect(saved(page)).toBeVisible();
  expect(await readingsOf(admin, account.id)).toHaveLength(1);
  expect(saves.count).toBe(1);
  expect(await keptEntries(page)).toEqual([]);
});

test("a cancelled sign-in comes back to the kept reading with a message, and doesn't save it", async ({ page }) => {
  const saves = countSaves(page);
  await page.goto("/");
  await keep(page, "sessionStorage", entry("oauth", "code-cancel"));

  // What Supabase sends back when the reader cancels at Google. The callback
  // builds its redirect from the request's host, which `next start` reports as
  // localhost rather than 127.0.0.1, so follow its path on this origin, where
  // the entry was stored.
  const next = encodeURIComponent("/reading?resume=code-cancel");
  const response = await page.request.get(`/auth/callback?next=${next}&error=access_denied&error_description=denied`, {
    maxRedirects: 0,
  });
  const location = new URL(response.headers().location);
  expect(`${location.pathname}${location.search}`).toBe("/reading?resume=code-cancel&auth_error=1");
  await page.goto(`${location.pathname}${location.search}`);

  await expect(page).toHaveURL(/\/reading\?resume=code-cancel&auth_error=1$/);
  await expect(readingHeading(page)).toBeVisible();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(/We couldn't sign you in/);
  await expect(page.getByRole("button", { name: "Save to journal" })).toBeVisible();
  expect(saves.count).toBe(0);
});

test("signing out forgets any kept reading", async ({ page, account }) => {
  await page.goto("/");
  await signIn(page, account);
  await keep(page, "sessionStorage", entry("oauth", "code-a"));
  await keep(page, "localStorage", entry("email", "code-b", account.id));

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  expect(await keptEntries(page)).toEqual([]);

  // Coming back to its URL later finds nothing to restore.
  await submitSignIn(page, account.email, account.password);
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  await page.goto("/reading?resume=code-b");
  await expect(page.getByRole("button", { name: /Open reading/ })).toBeVisible();
  await expect(page).toHaveURL(/\/reading$/);
});

test("once the confirmation link's tab saves the reading, the first tab shows it saved instead of saving it again", async ({
  page,
  context,
  admin,
  account,
}) => {
  // First tab: the reader asked to save while signed out and signed up; the
  // reading is kept for the new account and still on screen here.
  const firstSaves = countSaves(page);
  await page.goto("/");
  await keep(page, "localStorage", entry("email", "code-tabs", account.id));
  await page.goto("/reading?resume=code-tabs");
  await expect(readingHeading(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Save to journal" })).toBeVisible();

  // Second tab: the confirmation link signs the reader in and saves it.
  const linkTab = await context.newPage();
  const linkSaves = countSaves(linkTab);
  await linkTab.goto("/");
  await signIn(linkTab, account);
  await linkTab.goto("/reading?resume=code-tabs");
  await expect(saved(linkTab)).toBeVisible();

  // The first tab no longer offers a second save.
  await expect(saved(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Save to journal" })).toHaveCount(0);
  expect(await readingsOf(admin, account.id)).toHaveLength(1);
  expect(linkSaves.count).toBe(1);
  expect(firstSaves.count).toBe(0);
});

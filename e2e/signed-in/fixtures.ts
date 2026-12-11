import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { spreadFromIds } from "@/lib/cards";
import type { DrawnCard } from "@/types";
import { test as base, expect } from "../fixtures";
import { localSupabase } from "./local-supabase";

/**
 * Fixtures for the signed-in suite. Every test gets its own user in the local
 * Supabase, created with the admin API with its email already confirmed
 * ("Confirm email" is on, #224) and deleted afterwards; deleting it also deletes its readings
 * (on delete cascade). Tests check the database through `admin`, a client
 * with the local service role key, which bypasses row-level security.
 */

export interface Account {
  id: string;
  email: string;
  password: string;
}

export interface SavedReadingRow {
  id: string;
  user_id: string;
  intention: string | null;
  drawn_cards: DrawnCard[];
  reading: {
    title: string;
    interpretations: { short: string; long?: string }[];
    together?: string;
  };
}

export const test = base.extend<{ admin: SupabaseClient; account: Account }>({
  // `provide` is Playwright's `use`, renamed so the React hooks lint rule
  // doesn't mistake it for React's use(). Playwright needs the `{}` pattern.
  admin: async ({}, provide) => {
    const { url, serviceRoleKey } = localSupabase();
    await provide(
      createClient(url, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    );
  },
  account: async ({ admin }, provide) => {
    const email = `reader-${randomUUID()}@example.com`;
    const password = `pw-${randomUUID()}`;
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (error) throw error;
    await provide({ id: data.user.id, email, password });
    await admin.auth.admin.deleteUser(data.user.id);
  },
});

export { expect };

/** Opens the sign-in window from the header and switches to its sign-in tab. */
export async function openSignIn(page: Page) {
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("tab", { name: "Sign in", exact: true }).click();
  return dialog;
}

/** Fills and submits the sign-in form; doesn't wait for the outcome. */
export async function submitSignIn(page: Page, email: string, password: string) {
  const dialog = await openSignIn(page);
  await dialog.getByRole("textbox", { name: "Email" }).fill(email);
  await dialog.getByLabel("Password").fill(password);
  await dialog.getByRole("button", { name: "Sign in", exact: true }).click();
  return dialog;
}

/** Signs in through the sign-in window on the current page. */
export async function signIn(page: Page, account: Account) {
  const dialog = await submitSignIn(page, account.email, account.password);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
}

/** The user's readings, newest first, read with the service role. */
export async function readingsOf(admin: SupabaseClient, userId: string) {
  const { data, error } = await admin
    .from("readings")
    .select("id, user_id, intention, drawn_cards, reading")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as SavedReadingRow[];
}

/** Stores a reading for the user directly in the database. */
export async function insertReading(
  admin: SupabaseClient,
  userId: string,
  { title, cardIds, intention = null }: { title: string; cardIds: string[]; intention?: string | null }
) {
  const { data, error } = await admin
    .from("readings")
    .insert({
      user_id: userId,
      intention,
      drawn_cards: spreadFromIds(cardIds),
      reading: {
        title,
        summary: `Summary of ${title}.`,
        position_labels: cardIds.map((_, i) => `Position ${i + 1}`),
        interpretations: cardIds.map((_, i) => ({
          short: `${title}: short text ${i + 1}.`,
          long: `${title}: long text ${i + 1}.`,
        })),
        reflection_questions: ["A question?"],
        actions: ["An action."],
        closing: "A closing line.",
      },
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

interface MailpitSearch {
  messages: { ID: string; Subject: string }[];
}

/**
 * The first link in the newest email Supabase Auth sent to `to`, read from
 * the local mail catcher (Mailpit's API). Waits for the email to arrive, and
 * for `count` matching emails when an earlier one is already there.
 */
export async function linkInEmailTo(to: string, subject: RegExp, { count = 1 } = {}): Promise<string> {
  const { mailUrl } = localSupabase();
  let id: string | undefined;
  await expect
    .poll(
      async () => {
        const response = await fetch(`${mailUrl}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`);
        if (!response.ok) return undefined;
        const { messages } = (await response.json()) as MailpitSearch;
        // Newest first.
        const matching = messages.filter((message) => subject.test(message.Subject));
        id = matching.length >= count ? matching[0].ID : undefined;
        return id;
      },
      { message: `email to ${to}`, timeout: 15_000 }
    )
    .toBeTruthy();
  const message = (await (await fetch(`${mailUrl}/api/v1/message/${id}`)).json()) as { HTML: string };
  const href = message.HTML.match(/href="([^"]+)"/)?.[1];
  expect(href, "link in the email").toBeTruthy();
  return href!.replaceAll("&amp;", "&");
}

/**
 * The access token of the browser's session, from the Supabase auth cookie
 * (`sb-<ref>-auth-token`, possibly split into `.0`, `.1`… chunks).
 */
export async function sessionAccessToken(page: Page): Promise<string> {
  const chunks = (await page.context().cookies())
    .filter(({ name }) => /^sb-.+-auth-token(\.\d+)?$/.test(name))
    .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  expect(chunks.length, "Supabase auth cookie").toBeGreaterThan(0);
  const raw = chunks.map(({ value }) => decodeURIComponent(value)).join("");
  const json = raw.startsWith("base64-") ? Buffer.from(raw.slice(7), "base64url").toString("utf8") : raw;
  return (JSON.parse(json) as { access_token: string }).access_token;
}

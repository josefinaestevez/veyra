import { randomUUID } from "node:crypto";
import { FAKE_READING } from "../fixtures";
import { revealAllCards } from "../helpers";
import { expect, insertReading, readingsOf, signIn, test } from "./fixtures";

const text = FAKE_READING.en;

test("a saved reading is stored, listed in the journal and opens with its long interpretations", async ({
  page,
  gemini,
  admin,
  account,
}) => {
  const question = "What do I need to let go of?";
  await page.goto("/");
  await signIn(page, account);

  await page.getByRole("link", { name: "Start your reading" }).click();
  await page.getByRole("button", { name: /With a question/ }).click();
  await page.getByPlaceholder("What question do you want to sit with?").fill(question);
  await page.getByRole("button", { name: "Draw My Cards" }).click();
  await revealAllCards(page, 3);
  await page.getByRole("button", { name: "Get My Reading" }).click();
  await expect(page.getByRole("heading", { level: 1, name: text.title })).toBeVisible();
  const { cardIds } = gemini.readingRequests[0];

  await page.getByRole("button", { name: "Save to journal" }).click();
  await expect(page.getByText("✦ Saved to your journal")).toBeVisible();

  // The database has the reading, for this user, with the long texts.
  const rows = await readingsOf(admin, account.id);
  expect(rows).toHaveLength(1);
  const [row] = rows;
  expect(row.intention).toBe(question);
  expect(row.drawn_cards.map(({ card }) => card.id)).toEqual(cardIds);
  expect(row.reading.title).toBe(text.title);
  expect(row.reading.interpretations.map(({ long }) => long)).toEqual(cardIds.map((_, i) => text.long(i)));

  // The journal lists it and opens it.
  await page.getByRole("link", { name: "Journal", exact: true }).click();
  await expect(page).toHaveURL(/\/journal$/);
  await expect(page.getByRole("heading", { level: 1, name: "Your Journal" })).toBeVisible();
  await expect(page.getByText("1 reading saved")).toBeVisible();
  await page.getByRole("link", { name: new RegExp(text.title) }).click();

  await expect(page).toHaveURL(new RegExp(`/journal/${row.id}$`));
  await expect(page.getByRole("heading", { level: 1, name: text.title })).toBeVisible();
  await expect(page.getByText(`“${question}”`)).toBeVisible();
  await expect(page.getByText(text.summary)).toBeVisible();
  await expect(page.getByText(text.long(0))).toBeHidden();
  await page.getByText("Reflect deeper").click();
  for (const i of cardIds.keys()) await expect(page.getByText(text.long(i))).toBeVisible();
});

test("the journal lists only the reader's own readings, newest first", async ({ page, admin, account }) => {
  const older = await insertReading(admin, account.id, { title: "Older Reading", cardIds: ["the-fool"] });
  const newer = await insertReading(admin, account.id, {
    title: "Newer Reading",
    cardIds: ["the-magician", "the-star", "the-moon"],
    intention: "Where am I headed?",
  });

  // Someone else's reading, which row-level security must keep out.
  const { data: other, error } = await admin.auth.admin.createUser({
    email: `other-${randomUUID()}@example.com`,
    password: `pw-${randomUUID()}`,
    email_confirm: true,
  });
  if (error) throw error;
  try {
    await insertReading(admin, other.user.id, { title: "Someone Else's Reading", cardIds: ["the-sun"] });

    await page.goto("/");
    await signIn(page, account);
    await page.goto("/journal");

    await expect(page.getByText("2 readings saved")).toBeVisible();
    const entries = page.getByRole("main").getByRole("listitem");
    await expect(entries).toHaveCount(2);
    await expect(entries.nth(0)).toContainText("Newer Reading");
    await expect(entries.nth(0)).toContainText("“Where am I headed?”");
    await expect(entries.nth(0)).toContainText("3-card spread");
    await expect(entries.nth(1)).toContainText("Older Reading");
    await expect(entries.nth(1)).toContainText("Single card");
    await expect(page.getByText("Someone Else's Reading")).toHaveCount(0);

    await entries.nth(1).getByRole("link").click();
    await expect(page).toHaveURL(new RegExp(`/journal/${older}$`));
    await expect(page.getByRole("heading", { level: 1, name: "Older Reading" })).toBeVisible();
    expect((await readingsOf(admin, account.id)).map(({ id }) => id)).toEqual([newer, older]);
  } finally {
    await admin.auth.admin.deleteUser(other.user.id);
  }
});

test("removing a reading deletes it from the database and the journal", async ({ page, admin, account }) => {
  const kept = await insertReading(admin, account.id, { title: "Reading To Keep", cardIds: ["the-fool"] });
  const removed = await insertReading(admin, account.id, { title: "Reading To Remove", cardIds: ["the-tower"] });

  await page.goto("/");
  await signIn(page, account);
  await page.goto(`/journal/${removed}`);
  await expect(page.getByRole("heading", { level: 1, name: "Reading To Remove" })).toBeVisible();

  // Cancelling keeps it.
  await page.getByRole("button", { name: "Remove reading" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  expect(await readingsOf(admin, account.id)).toHaveLength(2);

  await page.getByRole("button", { name: "Remove reading" }).click();
  await expect(page.getByText("Remove this reading?")).toBeVisible();
  await page.getByRole("button", { name: "Yes, remove" }).click();

  await expect(page).toHaveURL(/\/journal$/);
  await expect(page.getByText("1 reading saved")).toBeVisible();
  await expect(page.getByText("Reading To Keep")).toBeVisible();
  await expect(page.getByText("Reading To Remove")).toHaveCount(0);
  expect((await readingsOf(admin, account.id)).map(({ id }) => id)).toEqual([kept]);

  // Its page is gone too.
  await page.goto(`/journal/${removed}`);
  await expect(page.getByText("This reading isn't in your journal. It may have been removed.")).toBeVisible();
});

test("a signed-out visitor to a journal entry signs in from the page and then sees it", async ({
  page,
  admin,
  account,
}) => {
  const id = await insertReading(admin, account.id, { title: "Behind The Sign-In", cardIds: ["the-star"] });

  await page.goto(`/journal/${id}`);
  const main = page.getByRole("main");
  await expect(main.getByText("Sign in to see your journal.")).toBeVisible();
  await expect(page.getByText("Behind The Sign-In")).toHaveCount(0);

  await main.getByRole("button", { name: "Sign in", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Sign In", exact: true }).click();
  await dialog.getByRole("textbox", { name: "Email" }).fill(account.email);
  await dialog.getByLabel("Password").fill(account.password);
  await dialog.getByRole("button", { name: "Sign in", exact: true }).click();

  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(new RegExp(`/journal/${id}$`));
  await expect(page.getByRole("heading", { level: 1, name: "Behind The Sign-In" })).toBeVisible();
});

import { randomUUID } from "node:crypto";
import { FAKE_READING } from "../fixtures";
import { reflectionButton, revealAllCards, startOpenReading } from "../helpers";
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
  await reflectionButton(page).click();
  await page.getByLabel(/If something is on your mind/).fill(question);
  await page.getByRole("button", { name: "Draw my cards" }).click();
  await revealAllCards(page, 3);
  await page.getByRole("button", { name: "Get my reading" }).click();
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
  expect(row.reading.together).toBe(text.together);

  // The journal lists it and opens it.
  await page.getByRole("link", { name: "Journal", exact: true }).click();
  await expect(page).toHaveURL(/\/journal$/);
  await expect(page.getByRole("heading", { level: 1, name: "Your journal" })).toBeVisible();
  await expect(page.getByText("1 reading saved")).toBeVisible();
  await page.getByRole("link", { name: new RegExp(text.title) }).click();

  await expect(page).toHaveURL(new RegExp(`/journal/${row.id}$`));
  await expect(page.getByRole("heading", { level: 1, name: text.title })).toBeVisible();
  await expect(page.getByText(`“${question}”`)).toBeVisible();
  await expect(page.getByText(text.summary)).toBeVisible();
  await expect(page.getByRole("heading", { name: "The cards together" })).toBeVisible();
  await expect(page.getByText(text.together)).toBeVisible();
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
  await page.getByRole("button", { name: "Delete reading" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  expect(await readingsOf(admin, account.id)).toHaveLength(2);

  await page.getByRole("button", { name: "Delete reading" }).click();
  await expect(page.getByText("Delete this reading? This can’t be undone.")).toBeVisible();
  await page.getByRole("button", { name: "Yes, delete" }).click();

  await expect(page).toHaveURL(/\/journal$/);
  await expect(page.getByText("1 reading saved")).toBeVisible();
  await expect(page.getByText("Reading To Keep")).toBeVisible();
  await expect(page.getByText("Reading To Remove")).toHaveCount(0);
  expect((await readingsOf(admin, account.id)).map(({ id }) => id)).toEqual([kept]);

  // Its page is gone too.
  await page.goto(`/journal/${removed}`);
  await expect(page.getByText("This reading isn't in your journal. It may have been deleted.")).toBeVisible();
});

test("a signed-out visitor to a journal entry is sent to sign in, then lands on the entry", async ({
  page,
  admin,
  account,
}) => {
  const id = await insertReading(admin, account.id, { title: "Behind The Sign-In", cardIds: ["the-star"] });

  await page.goto(`/journal/${id}?from=email`);
  await expect(page).toHaveURL((url) => url.pathname === "/sign-in");
  await expect(page.getByText("Behind The Sign-In")).toHaveCount(0);

  const main = page.getByRole("main");
  await main.getByRole("textbox", { name: "Email" }).fill(account.email);
  await main.getByLabel("Password").fill(account.password);
  await main.getByRole("button", { name: "Sign in", exact: true }).click();

  // Back on the page asked for, query included.
  await expect(page).toHaveURL(new RegExp(`/journal/${id}\\?from=email$`));
  await expect(page.getByRole("heading", { level: 1, name: "Behind The Sign-In" })).toBeVisible();
});

test("the Spanish journal sends a signed-out visitor to the Spanish sign-in page and back", async ({
  page,
  account,
}) => {
  await page.goto("/es/journal");
  await expect(page).toHaveURL((url) => url.pathname === "/es/sign-in");

  const main = page.getByRole("main");
  await main.getByRole("textbox", { name: "Correo electrónico" }).fill(account.email);
  await main.getByLabel("Contraseña").fill(account.password);
  await main.getByRole("button", { name: "Iniciar sesión", exact: true }).click();

  await expect(page).toHaveURL(/\/es\/journal$/);
  await expect(page.getByRole("heading", { level: 1, name: "Tu diario" })).toBeVisible();
});

test("a signed-in reader who opens the sign-in page goes straight to next, or home if next is unsafe", async ({
  page,
  account,
}) => {
  await page.goto("/");
  await signIn(page, account);

  await page.goto("/sign-in?next=%2Fjournal");
  await expect(page).toHaveURL(/\/journal$/);

  for (const next of ["//evil.com", "https://evil.com", "/\\evil.com"]) {
    await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
    await expect(page, next).toHaveURL(/^http:\/\/localhost:\d+\/$/);
  }
});

test("the journal lists one page of readings and loads the rest on request, with a retry after a failure", async ({
  page,
  admin,
  account,
}) => {
  // Two pages' worth, inserted one after another so their order is fixed.
  const total = 23;
  const pageSize = 20;
  for (let n = 1; n <= total; n++) {
    await insertReading(admin, account.id, { title: `Reading ${String(n).padStart(2, "0")}`, cardIds: ["the-fool"] });
  }

  await page.goto("/");
  await signIn(page, account);
  await page.goto("/journal");

  // The count is the real total, but only the first page is listed, newest first.
  const main = page.getByRole("main");
  await expect(page.getByText(`${total} readings saved`)).toBeVisible();
  const entries = main.getByRole("listitem");
  await expect(entries).toHaveCount(pageSize);
  await expect(entries.first()).toContainText("Reading 23");
  await expect(entries.last()).toContainText("Reading 04");
  await expect(main.getByText("Reading 03")).toHaveCount(0);
  await expect(main.getByRole("status")).toHaveText(`Showing ${pageSize} of ${total}`);

  // A failed request says so and keeps what is listed; the button retries.
  let failNext = true;
  await page.route("**/api/readings?offset=*", async (route) => {
    if (failNext) {
      failNext = false;
      await route.fulfill({ status: 500, json: { error: "Could not load readings" } });
    } else {
      await route.continue();
    }
  });
  await main.getByRole("button", { name: "Load more" }).click();
  await expect(main.getByRole("alert")).toHaveText("We couldn't load more readings. Please try again.");
  await expect(entries).toHaveCount(pageSize);

  await main.getByRole("button", { name: "Try again" }).click();
  await expect(entries).toHaveCount(total);
  await expect(entries.last()).toContainText("Reading 01");
  await expect(main.getByRole("alert")).toHaveCount(0);
  await expect(main.getByRole("status")).toHaveText(`Showing ${total} of ${total}`);
  await expect(main.getByRole("button", { name: /Load more|Try again/ })).toHaveCount(0);

  // Focus moves to the first reading that was added, and no reading is repeated.
  await expect(entries.nth(pageSize).getByRole("link")).toBeFocused();
  await expect(main.getByText("Reading 04")).toHaveCount(1);
});

test("a journal that fits on one page has no load more button", async ({ page, admin, account }) => {
  await insertReading(admin, account.id, { title: "Only Reading", cardIds: ["the-fool"] });

  await page.goto("/");
  await signIn(page, account);
  await page.goto("/journal");

  await expect(page.getByText("1 reading saved")).toBeVisible();
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Load more" })).toHaveCount(0);
  await expect(page.getByText(/^Showing /)).toHaveCount(0);
});

test("a malformed reading is listed without breaking the journal, and can be removed", async ({
  page,
  admin,
  account,
}) => {
  const id = await insertReading(admin, account.id, { title: "Broken Reading", cardIds: ["the-fool"] });
  // Passes the database's checks (a list), but not the app's (a list of objects).
  const { data } = await admin.from("readings").select("reading").eq("id", id).single();
  const { error } = await admin
    .from("readings")
    .update({ reading: { ...data!.reading, interpretations: ["not an object"] } })
    .eq("id", id);
  if (error) throw error;

  await page.goto("/");
  await signIn(page, account);
  await page.goto("/journal");
  await page.getByRole("link", { name: /Broken Reading/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /damaged/ })).toBeVisible();

  await page.getByRole("button", { name: "Delete reading" }).click();
  await page.getByRole("button", { name: /^Yes/ }).click();
  await expect(page).toHaveURL(/\/journal$/);
  await expect(page.getByText("No readings saved yet.")).toBeVisible();
});

test("a long unbroken question wraps inside the entry", async ({ page, admin, account }) => {
  const intention = `https://example.com/${"averylongpathsegment".repeat(10)}`;
  const id = await insertReading(admin, account.id, { title: "Long Link", cardIds: ["the-fool"], intention });
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await signIn(page, account);
  await page.goto(`/journal/${id}`);
  await expect(page.getByText(`“${intention}”`)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("saving after the session is gone asks to sign in again, then saves", async ({
  page,
  context,
  admin,
  account,
}) => {
  await page.goto("/");
  await signIn(page, account);
  await page.getByRole("link", { name: "Start your reading" }).click();
  await startOpenReading(page);
  await revealAllCards(page, 3);
  await page.getByRole("button", { name: "Get my reading" }).click();
  await context.clearCookies();
  await page.getByRole("button", { name: "Save to journal" }).click();

  const dialog = page.getByRole("dialog", { name: "Welcome back" });
  await dialog.getByRole("textbox", { name: "Email" }).fill(account.email);
  await dialog.getByLabel("Password").fill(account.password);
  await dialog.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByText("✦ Saved to your journal")).toBeVisible();
  expect(await readingsOf(admin, account.id)).toHaveLength(1);
});

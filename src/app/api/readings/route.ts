import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { confirmedUser } from "@/lib/supabase/session-state";
import {
  JOURNAL_FULL_ERROR,
  JOURNAL_LIST_COLUMNS,
  SAVE_LIMIT_ERROR,
  journalPageRange,
  parseJournalEntries,
  parseOffset,
} from "@/lib/journal";
import { createRateLimiter } from "@/lib/rate-limit";
import { parseBody, saveReadingRequestSchema } from "@/lib/schemas";

// Bursts only; the database holds the real limit (30 an hour).
const saveLimiter = createRateLimiter({ windowMs: 60_000 });
const SAVES_PER_MINUTE = 10;

export async function POST(request: Request) {
  const supabase = await createClient();
  // An account whose email isn't confirmed counts as signed out (#224).
  const user = confirmedUser((await supabase.auth.getUser()).data.user);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Keyed by account, and before parsing, so malformed requests count too. The
  // error is not SAVE_LIMIT_ERROR: a minute's wait is enough, so "Try again" fits.
  const retryAfter = saveLimiter(user.id, SAVES_PER_MINUTE);
  if (retryAfter > 0) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  const parsed = await parseBody(request, saveReadingRequestSchema);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { cardIds: drawn_cards, intention, reading } = parsed.data;

  const { data, error } = await supabase
    .from("readings")
    .insert({ user_id: user.id, intention, drawn_cards, reading })
    .select("id")
    .single();

  // The database's limits (#164): 30 saves an hour, 1,000 kept readings.
  if (error?.code === "PT429") {
    return NextResponse.json({ error: SAVE_LIMIT_ERROR }, { status: 429 });
  }
  if (error?.code === "PT409") {
    return NextResponse.json({ error: JOURNAL_FULL_ERROR }, { status: 409 });
  }
  if (error) {
    console.error("Saving reading failed:", error);
    return NextResponse.json({ error: "Could not save reading" }, { status: 500 });
  }

  return NextResponse.json(data);
}

/**
 * One page of the signed-in reader's readings, newest first, as list entries
 * (the title only, not the long interpretations): `?offset=N` starts at the
 * Nth reading and the page holds JOURNAL_PAGE_SIZE of them.
 */
export async function GET(request: Request) {
  const supabase = await createClient();
  // An account whose email isn't confirmed counts as signed out (#224).
  const user = confirmedUser((await supabase.auth.getUser()).data.user);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const offset = parseOffset(new URL(request.url).searchParams.get("offset"));
  if (offset === null) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("readings")
    .select(JOURNAL_LIST_COLUMNS)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(...journalPageRange(offset));

  if (error) {
    console.error("Loading readings failed:", error);
    return NextResponse.json({ error: "Could not load readings" }, { status: 500 });
  }

  return NextResponse.json({ entries: parseJournalEntries(data ?? []) });
}

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { JOURNAL_LIST_COLUMNS, journalPageRange, parseOffset } from "@/lib/journal";
import { JOURNAL_FULL_ERROR, SAVE_LIMIT_ERROR } from "@/lib/journal";
import { parseBody, saveReadingRequestSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
  const {
    data: { user },
  } = await supabase.auth.getUser();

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

  return NextResponse.json({ entries: data });
}

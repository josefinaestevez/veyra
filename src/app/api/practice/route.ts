import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { confirmedUser } from "@/lib/supabase/session-state";
import { RHYTHM_LOOKBACK_DAYS, RHYTHM_MAX_TIMES } from "@/lib/practice-rhythm";

/**
 * When the signed-in reader practiced lately (#223): the times they marked a
 * lesson as done or saved a reading, over the last five weeks. The browser
 * counts them into weeks in the reader's own time zone (lib/practice-rhythm).
 * Reads data the reader already keeps; nothing new is stored.
 */
export async function GET() {
  const supabase = await createClient();
  // An account whose email isn't confirmed counts as signed out (#224).
  const user = confirmedUser((await supabase.auth.getUser()).data.user);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const since = new Date(Date.now() - RHYTHM_LOOKBACK_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const [lessons, readings] = await Promise.all([
    supabase
      .from("lesson_progress")
      .select("completed_at")
      .eq("user_id", user.id)
      .gte("completed_at", since)
      .order("completed_at", { ascending: false })
      .limit(RHYTHM_MAX_TIMES),
    supabase
      .from("readings")
      .select("created_at")
      .eq("user_id", user.id)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(RHYTHM_MAX_TIMES),
  ]);

  const error = lessons.error ?? readings.error;
  if (error) {
    console.error("Loading practice failed:", error);
    return NextResponse.json({ error: "Could not load practice" }, { status: 500 });
  }

  const times = [
    ...((lessons.data ?? []) as { completed_at: string }[]).map((row) => row.completed_at),
    ...((readings.data ?? []) as { created_at: string }[]).map((row) => row.created_at),
  ];
  return NextResponse.json({ times });
}

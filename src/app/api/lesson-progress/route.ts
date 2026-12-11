import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { confirmedUser } from "@/lib/supabase/session-state";
import { doneLessonIds } from "@/lib/lesson-progress";

/** The ids of the lessons the signed-in reader has marked as done. */
export async function GET() {
  const supabase = await createClient();
  // An account whose email isn't confirmed counts as signed out (#224).
  const user = confirmedUser((await supabase.auth.getUser()).data.user);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase.from("lesson_progress").select("lesson_id").eq("user_id", user.id);

  if (error) {
    console.error("Loading lesson progress failed:", error);
    return NextResponse.json({ error: "Could not load progress" }, { status: 500 });
  }

  return NextResponse.json({ done: doneLessonIds((data ?? []).map((row: { lesson_id: string }) => row.lesson_id)) });
}

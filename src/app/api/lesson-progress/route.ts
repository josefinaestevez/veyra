import { NextResponse } from "next/server";
import { requireUser } from "@/lib/supabase/require-user";
import { doneLessonIds } from "@/lib/lesson-progress";

/** The ids of the lessons the signed-in reader has marked as done. */
export async function GET() {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  const { supabase, user } = auth;

  const { data, error } = await supabase.from("lesson_progress").select("lesson_id").eq("user_id", user.id);

  if (error) {
    console.error("Loading lesson progress failed:", error);
    return NextResponse.json({ error: "Could not load progress" }, { status: 500 });
  }

  return NextResponse.json({ done: doneLessonIds((data ?? []).map((row: { lesson_id: string }) => row.lesson_id)) });
}

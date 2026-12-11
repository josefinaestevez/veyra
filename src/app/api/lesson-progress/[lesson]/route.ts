import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { confirmedUser } from "@/lib/supabase/session-state";
import { PROGRESS_FULL_ERROR, isLessonId } from "@/lib/lesson-progress";

type Context = { params: Promise<{ lesson: string }> };

/** Signed-in user, or the response to send instead. */
async function signedIn() {
  const supabase = await createClient();
  // An account whose email isn't confirmed counts as signed out (#224).
  const user = confirmedUser((await supabase.auth.getUser()).data.user);
  return user ? { supabase, user } : null;
}

/** Marks a lesson as done. Marking one that is already done changes nothing. */
export async function PUT(_request: Request, { params }: Context) {
  const { lesson } = await params;
  const session = await signedIn();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isLessonId(lesson)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { supabase, user } = session;
  // Ignoring duplicates means there is nothing to update, so no update policy is needed.
  const { error } = await supabase
    .from("lesson_progress")
    .upsert({ user_id: user.id, lesson_id: lesson }, { onConflict: "user_id,lesson_id", ignoreDuplicates: true });

  // The database's limit: 100 marked lessons a reader.
  if (error?.code === "PT409") {
    return NextResponse.json({ error: PROGRESS_FULL_ERROR }, { status: 409 });
  }
  if (error) {
    console.error("Saving lesson progress failed:", error);
    return NextResponse.json({ error: "Could not save progress" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

/** Marks a lesson as not done. Unmarking one that isn't done changes nothing. */
export async function DELETE(_request: Request, { params }: Context) {
  const { lesson } = await params;
  const session = await signedIn();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isLessonId(lesson)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { supabase, user } = session;
  const { error } = await supabase.from("lesson_progress").delete().eq("user_id", user.id).eq("lesson_id", lesson);

  if (error) {
    console.error("Removing lesson progress failed:", error);
    return NextResponse.json({ error: "Could not save progress" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

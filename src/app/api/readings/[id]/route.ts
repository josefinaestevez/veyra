import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { confirmedUser } from "@/lib/supabase/session-state";
import { isReadingId } from "@/lib/journal";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  // An account whose email isn't confirmed counts as signed out (#224).
  const user = confirmedUser((await supabase.auth.getUser()).data.user);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // A malformed id can't match any reading; answering here also keeps a
  // Postgres uuid cast error from being reported as a 500.
  if (!isReadingId(id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data, error } = await supabase.from("readings").delete().eq("id", id).eq("user_id", user.id).select("id");

  if (error) {
    console.error("Deleting reading failed:", error);
    return NextResponse.json({ error: "Could not delete reading" }, { status: 500 });
  }

  // RLS hides other users' readings, so "not yours" is reported as not found.
  if (!data || data.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

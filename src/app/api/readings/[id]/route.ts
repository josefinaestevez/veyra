import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// z.guid() rather than z.uuid(): ids only need the canonical 8-4-4-4-12 hex
// form, not RFC 9562 version and variant bits (Postgres doesn't check them).
const readingId = z.guid();

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // A malformed id can't match any reading; answering here also keeps a
  // Postgres uuid cast error from being reported as a 500.
  if (!readingId.safeParse(id).success) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data, error } = await supabase
    .from("readings")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id");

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

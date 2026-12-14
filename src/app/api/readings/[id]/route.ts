import { NextResponse } from "next/server";
import { requireUser } from "@/lib/supabase/require-user";
import { isReadingId } from "@/lib/journal";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await requireUser();
  if (auth.response) return auth.response;
  const { supabase, user } = auth;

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

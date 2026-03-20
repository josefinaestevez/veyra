import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { DrawnCard, ReadingResponse } from "@/types";

interface SaveReadingBody {
  intention: string | null;
  drawn_cards: DrawnCard[];
  reading: ReadingResponse;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body: SaveReadingBody = await request.json();
  const { intention, drawn_cards, reading } = body;

  const { data, error } = await supabase
    .from("readings")
    .insert({ user_id: user.id, intention, drawn_cards, reading })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("readings")
    .select("id, created_at, intention, drawn_cards, reading")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

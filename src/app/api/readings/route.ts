import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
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

  if (error) {
    console.error("Saving reading failed:", error);
    return NextResponse.json({ error: "Could not save reading" }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("readings")
    .select("id, created_at, intention, drawn_cards, reading")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Loading readings failed:", error);
    return NextResponse.json({ error: "Could not load readings" }, { status: 500 });
  }

  return NextResponse.json(data);
}

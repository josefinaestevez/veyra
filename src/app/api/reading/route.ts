import { NextResponse } from "next/server";
import { ReadingRequest, ReadingResponse } from "@/types";

// ─── Mock Reading ─────────────────────────────────────────────────────────────
// This is a realistic sample reading for The Fool / The High Priestess / The World.
// TODO: Replace this constant with an LLM call (e.g. Anthropic Claude API).
// The ReadingRequest body — including card names and keywords — should be injected
// into the system/user prompt at that point.

const MOCK_READING: ReadingResponse = {
  title: "Between Knowing and Becoming",
  summary:
    "You stand at a threshold — one foot still in the unknown, the other reaching toward something whole. The invitation here is to trust what you already sense beneath the surface.",
  interpretation:
    "The Fool speaks to a part of you that is still open, still curious, perhaps still finding its footing. There is an unformed quality to where you are — not a lack, but a kind of readiness. Something is beginning, or beginning again, and that can feel both freeing and disorienting at once.\n\nThe High Priestess sits at the center and asks you to slow down. Not every question needs an immediate answer. There is knowledge you already carry that hasn't been fully heard yet — intuitions, patterns you've noticed, a quiet knowing you may have been talking yourself out of. The tension here is between the urge to act and the wisdom of waiting.\n\nThe World closes the spread with a sense of arrival. Not a destination you've reached yet, but one that is possible — and closer than it feels. What you're moving toward is integration: a version of yourself and your circumstances that feels more complete, more honest, more yours. The path between The Fool and The World is exactly the one you're on.",
  reflection_questions: [
    "What do you already know — but haven't yet let yourself fully believe?",
    "Where in your life are you being asked to wait, and what makes that difficult?",
    "What would 'feeling whole' look like in this moment, even imperfectly?",
  ],
  actions: [
    "Set aside 10 minutes this week to write without a goal — let what's unsaid come to the surface.",
    "Identify one decision you've been postponing and ask: is this avoidance, or genuine patience?",
    "Name one thing that feels complete or resolved, however small. Let yourself acknowledge it.",
  ],
  closing:
    "You don't have to have it figured out to be moving in the right direction.",
};

// ─── Route Handler ────────────────────────────────────────────────────────────

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Basic validation — cards must be an array of exactly 3 items
  const parsed = body as Partial<ReadingRequest>;
  if (!Array.isArray(parsed.cards) || parsed.cards.length !== 3) {
    return NextResponse.json(
      { error: "Request must include exactly 3 drawn cards" },
      { status: 400 }
    );
  }

  // TODO: Replace with LLM call here.
  // const reading = await generateReading(parsed as ReadingRequest);
  const reading: ReadingResponse = MOCK_READING;

  return NextResponse.json(reading);
}

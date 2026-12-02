import { NextResponse } from "next/server";
import { Resend } from "resend";

export interface FeedbackRequest {
  type: "bug" | "idea" | "general";
  message: string;
  email?: string;
}

const TYPE_LABELS: Record<FeedbackRequest["type"], string> = {
  bug: "Bug Report",
  idea: "New Idea",
  general: "General Feedback",
};

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { type, message, email } = body as Partial<FeedbackRequest>;

  if (!type || !(Object.keys(TYPE_LABELS) as FeedbackRequest["type"][]).includes(type)) {
    return NextResponse.json({ error: "Invalid feedback type" }, { status: 400 });
  }
  if (!message || message.trim().length < 3) {
    return NextResponse.json({ error: "Message is too short" }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.FEEDBACK_TO_EMAIL;
  if (!apiKey || !to) {
    return NextResponse.json({ error: "Feedback not configured" }, { status: 503 });
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: "Veyra Feedback <onboarding@resend.dev>",
      to,
      replyTo: email || undefined,
      subject: `[Veyra] ${TYPE_LABELS[type]}`,
      text: [
        `Type: ${TYPE_LABELS[type]}`,
        email ? `From: ${email}` : "From: anonymous",
        "",
        message.trim(),
      ].join("\n"),
    });
    if (error) throw new Error(error.message);

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Resend error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

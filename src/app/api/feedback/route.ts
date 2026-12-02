import { NextResponse } from "next/server";
import { Resend } from "resend";
import { feedbackRequestSchema, parseBody } from "@/lib/schemas";
import { FeedbackRequest } from "@/types";

const TYPE_LABELS: Record<FeedbackRequest["type"], string> = {
  bug: "Bug Report",
  idea: "New Idea",
  general: "General Feedback",
};

export async function POST(request: Request): Promise<NextResponse> {
  const parsed = await parseBody(request, feedbackRequestSchema);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { type, message, email } = parsed.data;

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
      replyTo: email,
      subject: `[Veyra] ${TYPE_LABELS[type]}`,
      text: [
        `Type: ${TYPE_LABELS[type]}`,
        email ? `From: ${email}` : "From: anonymous",
        "",
        message,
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

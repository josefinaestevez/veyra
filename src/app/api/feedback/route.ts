import { NextResponse } from "next/server";
import { Resend } from "resend";
import { feedbackRequestSchema, parseBody } from "@/lib/schemas";
import { FeedbackRequest } from "@/types";
import { createRateLimiter, rateLimit } from "@/lib/rate-limit";

const limiter = createRateLimiter({ windowMs: 10 * 60_000 });

const TYPE_LABELS: Record<FeedbackRequest["type"], string> = {
  bug: "Bug Report",
  idea: "New Idea",
  general: "General Feedback",
};

export async function POST(request: Request): Promise<NextResponse> {
  const limited = rateLimit(request, limiter, 5);
  if (limited) return limited;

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
      // The address is not format-checked, so only use it when plausible.
      replyTo: email?.includes("@") ? email : undefined,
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
    console.error("Feedback email failed:", err);
    return NextResponse.json({ error: "Could not send feedback" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { Resend } from "resend";
import { feedbackRequestSchema, parseBody } from "@/lib/schemas";
import { sendFeedbackEmail } from "@/lib/feedback-email";
import { createRateLimiter, rateLimit } from "@/lib/rate-limit";

const limiter = createRateLimiter({ windowMs: 10 * 60_000 });

export async function POST(request: Request): Promise<NextResponse> {
  const limited = rateLimit(request, limiter, 5);
  if (limited) return limited;

  const parsed = await parseBody(request, feedbackRequestSchema);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.FEEDBACK_TO_EMAIL;
  if (!apiKey || !to) {
    return NextResponse.json({ error: "Feedback not configured" }, { status: 503 });
  }

  try {
    await sendFeedbackEmail(new Resend(apiKey).emails, to, parsed.data);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Feedback email failed:", err);
    return NextResponse.json({ error: "Could not send feedback" }, { status: 500 });
  }
}

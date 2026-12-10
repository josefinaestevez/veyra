"use client";

import { useState } from "react";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button, TextField, inputVariants } from "@josefinaestevez/ui";
import { LIMIT_ERROR } from "@/lib/api";
import { FeedbackRequest } from "@/types";

type FeedbackType = FeedbackRequest["type"];
type Status = "idle" | "sending" | "success" | "limit" | "error";

export default function FeedbackPage() {
  const { t } = useLanguage();
  const [type, setType] = useState<FeedbackType>("general");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, message, email: email.trim() || undefined }),
      });
      if (res.ok) return setStatus("success");
      // Only the app's own 429 means "wait": a proxy can send one too.
      const body = (await res.json().catch(() => null)) as { error?: unknown } | null;
      setStatus(res.status === 429 && body?.error === LIMIT_ERROR ? "limit" : "error");
    } catch {
      setStatus("error");
    }
  }

  const types: { value: FeedbackType; label: string }[] = [
    { value: "bug", label: t.feedback.typeBug },
    { value: "idea", label: t.feedback.typeIdea },
    { value: "general", label: t.feedback.typeGeneral },
  ];

  if (status === "success") {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6 gap-4 text-center">
        <h1 className="font-serif text-arcana-accent text-2xl">{t.feedback.successTitle}</h1>
        <p className="font-sans text-arcana-mist text-sm max-w-xs">{t.feedback.successMessage}</p>
        <Link href="/" className="font-sans text-arcana-muted text-sm hover:text-arcana-mist transition-colors mt-4">
          {t.feedback.backToApp}
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <Link
            href="/"
            className="font-sans text-arcana-muted text-sm hover:text-arcana-mist transition-colors inline-block mb-4"
          >
            {t.feedback.backToApp}
          </Link>
          <h1 className="font-serif text-3xl text-arcana-parchment">{t.feedback.title}</h1>
          <p className="font-sans text-arcana-muted text-sm leading-relaxed">{t.feedback.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Type selector */}
          <div className="flex gap-2 flex-wrap">
            {types.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setType(value)}
                className={`font-sans text-xs px-4 py-2 rounded-full border transition-all ${
                  type === value
                    ? "border-arcana-accent/50 text-arcana-accent bg-arcana-accent/10"
                    : "border-arcana-accent/15 text-arcana-muted hover:text-arcana-mist"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Message */}
          <label htmlFor="feedback-message" className="sr-only">
            {t.feedback.messagePlaceholder}
          </label>
          <textarea
            id="feedback-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t.feedback.messagePlaceholder}
            rows={5}
            maxLength={1000}
            required
            className={inputVariants({ className: "resize-none rounded-xl p-4 leading-relaxed" })}
          />

          {/* Email */}
          <TextField
            id="feedback-email"
            type="email"
            label={t.feedback.emailPlaceholder}
            hideLabel
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.feedback.emailPlaceholder}
            hint={t.feedback.emailNote}
            inputClassName="rounded-xl"
          />

          {(status === "error" || status === "limit") && (
            <p role="alert" className="font-sans text-arcana-danger text-sm">
              {status === "limit" ? t.feedback.limitMessage : t.feedback.errorMessage}
            </p>
          )}

          <Button type="submit" disabled={message.trim().length < 3} isLoading={status === "sending"}>
            {status === "sending" ? t.feedback.sending : t.feedback.submit}
          </Button>
        </form>
      </div>
    </main>
  );
}

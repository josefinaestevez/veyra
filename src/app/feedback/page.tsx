"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { FeedbackRequest } from "@/app/api/feedback/route";

type FeedbackType = FeedbackRequest["type"];
type Status = "idle" | "sending" | "success" | "error";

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
      setStatus(res.ok ? "success" : "error");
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
        <p className="font-serif text-arcana-gold text-2xl">{t.feedback.successTitle}</p>
        <p className="font-sans text-arcana-mist text-sm max-w-xs">{t.feedback.successMessage}</p>
        <Link href="/" className="font-sans text-arcana-mist/50 text-sm hover:text-arcana-mist transition-colors mt-4">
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
          <Link href="/" className="font-sans text-arcana-mist/50 text-sm hover:text-arcana-mist transition-colors inline-block mb-4">
            {t.feedback.backToApp}
          </Link>
          <h1 className="font-serif text-3xl text-arcana-parchment">{t.feedback.title}</h1>
          <p className="font-sans text-arcana-mist/70 text-sm leading-relaxed">{t.feedback.subtitle}</p>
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
                    ? "border-arcana-gold/50 text-arcana-gold bg-arcana-gold/10"
                    : "border-arcana-gold/15 text-arcana-mist/50 hover:text-arcana-mist/70"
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
            className="w-full bg-transparent border border-arcana-gold/30 rounded-xl p-4 font-sans text-arcana-parchment text-sm leading-relaxed placeholder:text-arcana-mist/40 focus:outline-none focus:border-arcana-gold/60 resize-none transition-colors"
          />

          {/* Email */}
          <div className="space-y-1.5">
            <label htmlFor="feedback-email" className="sr-only">
              {t.feedback.emailPlaceholder}
            </label>
            <input
              id="feedback-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.feedback.emailPlaceholder}
              className="w-full bg-transparent border border-arcana-gold/30 rounded-xl px-4 py-3 font-sans text-arcana-parchment text-sm placeholder:text-arcana-mist/40 focus:outline-none focus:border-arcana-gold/60 transition-colors"
            />
            <p className="font-sans text-arcana-mist/40 text-xs px-1">{t.feedback.emailNote}</p>
          </div>

          {status === "error" && (
            <p className="font-sans text-red-400/80 text-sm">{t.feedback.errorMessage}</p>
          )}

          <Button
            type="submit"
            disabled={message.trim().length < 3}
            isLoading={status === "sending"}
          >
            {status === "sending" ? t.feedback.sending : t.feedback.submit}
          </Button>
        </form>
      </div>
    </main>
  );
}

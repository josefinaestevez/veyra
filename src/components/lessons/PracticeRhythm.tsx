"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { RHYTHM_WEEKS, practicedWeeks } from "@/lib/practice-rhythm";
import { rhythmLabel } from "@/lib/translations";

/**
 * The weekly practice rhythm (#223): "You've practiced in 3 of the last 4
 * weeks", from GET /api/practice. Shows only when there is something to say:
 * signed out, before the answer, after a failed request or with no practice
 * lately, it shows nothing, so a quiet month never reads as a loss.
 */
export function PracticeRhythm({ className }: { className?: string }) {
  const { t } = useLanguage();
  const { user, expireSession } = useAuth();
  const userId = user?.id ?? null;
  const [weeks, setWeeks] = useState<{ userId: string; count: number } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetch("/api/practice")
      .then(async (response) => {
        // The server no longer accepts the session: show the reader as signed out.
        if (response.status === 401 && !cancelled) void expireSession();
        if (!response.ok) return;
        const { times } = (await response.json()) as { times: string[] };
        if (!cancelled) setWeeks({ userId, count: practicedWeeks(times, new Date()) });
      })
      // The rhythm is a small extra: if it can't load, the page goes on without it.
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [userId, expireSession]);

  // An answer for whoever was signed in before doesn't show for the next reader.
  if (!weeks || weeks.userId !== userId || weeks.count === 0) return null;
  return (
    <div className={className}>
      <p className="font-sans text-arcana-muted text-sm">{rhythmLabel(t, weeks.count, RHYTHM_WEEKS)}</p>
      <p className="font-sans text-arcana-muted text-xs">{t.lessons.rhythmHint}</p>
    </div>
  );
}

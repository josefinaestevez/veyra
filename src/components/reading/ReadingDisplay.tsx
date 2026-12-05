"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import { DrawnCard, ReadingResponse, SaveReadingRequest } from "@/types";
import { ReflectionQuestions } from "./ReflectionQuestions";
import { Button, Card, Disclosure } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  browserSessionStorage,
  clearPendingReading,
  createNonce,
  resumePath,
  storePendingReading,
} from "@/lib/pending-reading";

interface ReadingDisplayProps {
  reading: ReadingResponse;
  drawnCards: DrawnCard[];
  intention: string | null;
  /** Save as soon as the user is known to be signed in (back from Google sign-in). */
  saveOnSignIn?: boolean;
  onReset: () => void;
}

type SaveState = "idle" | "saving" | "saved" | "error";

export function ReadingDisplay({ reading, drawnCards, intention, saveOnSignIn = false, onReset }: ReadingDisplayProps) {
  const { t } = useLanguage();
  const { user, isLoadingAuth, openAuthModal } = useAuth();
  const { interpretations } = reading;
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const spreadGrid = `grid gap-8 ${drawnCards.length === 1 ? "max-w-sm mx-auto" : "grid-cols-1 md:grid-cols-3"}`;

  const saveRequest = useCallback((): SaveReadingRequest => ({
    cardIds: drawnCards.map(({ card }) => card.id),
    intention,
    reading,
  }), [intention, drawnCards, reading]);

  const saveReading = useCallback(async () => {
    setSaveState("saving");
    const body = saveRequest();
    try {
      const res = await fetch("/api/readings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      setSaveState("saved");
      const storage = browserSessionStorage();
      if (storage) clearPendingReading(storage);
    } catch {
      setSaveState("error");
    }
  }, [saveRequest]);

  // Back from Google sign-in: the page restored this reading, so finish the
  // save the user asked for, once. Without a session it is only shown, and
  // Save to journal works as usual.
  const resumeHandled = useRef(false);
  useEffect(() => {
    if (!saveOnSignIn || isLoadingAuth || resumeHandled.current) return;
    resumeHandled.current = true;
    // Starts a request in response to the auth state settling (an external
    // system), which is what effects are for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user) void saveReading();
  }, [saveOnSignIn, isLoadingAuth, user, saveReading]);

  function handleSave() {
    if (user) {
      saveReading();
    } else {
      openAuthModal(saveReading, {
        // Google sign-in leaves the page; keep the reading to save it on return,
        // and come back through a URL carrying the nonce that unlocks it.
        beforeRedirect: () => {
          const storage = browserSessionStorage();
          const nonce = createNonce();
          if (storage && storePendingReading(storage, saveRequest(), Date.now(), nonce)) {
            return resumePath(window.location.pathname, nonce);
          }
        },
      });
    }
  }

  return (
    <article className="w-full max-w-6xl mx-auto px-4 py-10 space-y-14">

      {/* Title + summary */}
      <header className="text-center space-y-4 max-w-2xl mx-auto">
        <p className="font-sans text-arcana-mist/40 text-xs uppercase tracking-widest">{t.readingDisplay.tagline}</p>
        <h1 className="font-serif text-4xl text-arcana-parchment">{reading.title}</h1>
        <p className="font-sans text-arcana-accent/80 text-base leading-relaxed">{reading.summary}</p>
      </header>

      {/* Card interpretations — 1 column centered for single card, 3-column grid for full spread */}
      <section className={spreadGrid}>
        {drawnCards.map((drawnCard, i) => (
          <Card
            key={drawnCard.card.id}
            variant="muted"
            className="flex flex-col items-center gap-4"
          >
            <div className="relative h-48 w-32 rounded-lg overflow-hidden shrink-0">
              <Image
                src={drawnCard.card.imageUrl}
                alt={drawnCard.card.name}
                fill
                className="object-contain"
              />
            </div>

            <div className="text-center space-y-1">
              <p className="font-sans text-xs uppercase tracking-widest text-arcana-accent/60">
                {reading.position_labels[i] ?? drawnCard.position}
              </p>
              <p className="font-serif text-arcana-parchment text-lg font-bold">
                {drawnCard.card.name}
              </p>
            </div>

            {interpretations[i] && (
              <div className="space-y-2 text-center">
                {interpretations[i].short.split("\n").filter(Boolean).map((para, j) => (
                  <p key={j} className="font-sans text-arcana-parchment/70 text-sm leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>
            )}
          </Card>
        ))}
      </section>

      {/* Single expand toggle for all interpretations */}
      <Disclosure
        className="group -mt-4 [&>summary]:mx-auto [&>summary]:w-fit [&>summary]:px-5 [&>summary]:py-2"
        summary={
          <>
            <span className="group-open:hidden">{t.expandable.more}</span>
            <span className="hidden group-open:inline">{t.expandable.less}</span>
          </>
        }
      >
        <div className={spreadGrid}>
          {drawnCards.map(({ card }, i) => interpretations[i] && (
            <Card key={card.id} variant="muted" title={card.name} headingLevel={2} className="space-y-2 text-center">
              {interpretations[i].long.split("\n").filter(Boolean).map((para, j) => (
                <p key={j} className="text-arcana-parchment/70">{para}</p>
              ))}
            </Card>
          ))}
        </div>
      </Disclosure>

      {/* Reflection + Actions */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto">
        <ReflectionQuestions questions={reading.reflection_questions} />

        <div className="space-y-3">
          <h3 className="font-serif text-arcana-accent text-lg">{t.readingDisplay.actionsTitle}</h3>
          <ol className="space-y-3">
            {reading.actions.map((action, i) => (
              <li key={i} className="flex gap-3 items-start">
                <span className="font-sans text-arcana-accent/60 text-sm mt-0.5 shrink-0">{i + 1}.</span>
                <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">{action}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing */}
      <footer className="text-center border-t border-arcana-accent/20 pt-8 space-y-6">
        <p className="font-serif text-arcana-mist text-base italic">
          &ldquo;{reading.closing}&rdquo;
        </p>

        <div className="flex flex-col items-center gap-3">
          {saveState !== "saved" && (
            <Button
              variant="primary"
              onClick={handleSave}
              isLoading={saveState === "saving"}
            >
              {saveState === "error" ? "Try again" : "Save to journal"}
            </Button>
          )}
          {saveState === "saved" && (
            <p className="font-sans text-arcana-accent/80 text-sm">
              ✦ Saved to your journal
            </p>
          )}
          <Button variant="ghost" onClick={onReset}>{t.readingDisplay.newReading}</Button>
        </div>
      </footer>
    </article>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { deleteOutcome } from "@/lib/journal";
import { localizedHref } from "@/lib/localized-href";

export function DeleteReadingButton({ id }: { id: string }) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    setFailed(false);
    let outcome: ReturnType<typeof deleteOutcome> = "error";
    try {
      const response = await fetch(`/api/readings/${id}`, { method: "DELETE" });
      outcome = deleteOutcome(response.status);
    } catch {
      // Network failure: stay on the entry and report it below.
    }
    if (outcome === "removed") {
      router.push(localizedHref("/journal", language));
      router.refresh();
      return;
    }
    if (outcome === "signed_out") {
      // The page redirects signed-out visitors home when it re-renders; if it
      // doesn't, the error below still tells the reader the delete failed.
      router.refresh();
    }
    setDeleting(false);
    setFailed(true);
  }

  if (confirming) {
    return (
      <div className="flex flex-col items-center gap-3">
        <div className="flex items-center gap-4">
          <span className="font-sans text-arcana-muted text-xs">{t.journal.removeConfirm}</span>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="font-sans text-arcana-danger text-xs transition-colors disabled:opacity-40"
          >
            {deleting ? t.journal.removing : t.journal.removeYes}
          </button>
          <button
            onClick={() => {
              setConfirming(false);
              setFailed(false);
            }}
            disabled={deleting}
            className="font-sans text-arcana-muted text-xs hover:text-arcana-mist transition-colors disabled:opacity-40"
          >
            {t.journal.cancel}
          </button>
        </div>
        {failed && (
          <p role="alert" className="font-sans text-arcana-danger text-xs">
            {t.journal.deleteError}
          </p>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="font-sans text-arcana-muted text-xs hover:text-arcana-danger transition-colors"
    >
      {t.journal.removeReading}
    </button>
  );
}

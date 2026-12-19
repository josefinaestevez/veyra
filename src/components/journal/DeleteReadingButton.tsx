"use client";

import { useState } from "react";
import { Alert, Button, ConfirmDialog } from "@josefinaestevez/ui";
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

  return (
    <>
      <Button variant="link" tone="muted" size="sm" className="hover:text-danger" onClick={() => setConfirming(true)}>
        {t.journal.removeReading}
      </Button>
      <ConfirmDialog
        open={confirming}
        title={t.journal.removeConfirm}
        confirmLabel={t.journal.removeYes}
        cancelLabel={t.journal.cancel}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          setConfirming(false);
          setFailed(false);
        }}
      >
        {failed && <Alert appearance="inline">{t.journal.deleteError}</Alert>}
      </ConfirmDialog>
    </>
  );
}

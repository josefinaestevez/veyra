"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function DeleteReadingButton({ id }: { id: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    await fetch(`/api/readings/${id}`, { method: "DELETE" });
    router.push("/journal");
    router.refresh();
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-4">
        <span className="font-sans text-arcana-mist/50 text-xs">Remove this reading?</span>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="font-sans text-red-400/70 text-xs hover:text-red-400 transition-colors disabled:opacity-40"
        >
          {deleting ? "Removing…" : "Yes, remove"}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="font-sans text-arcana-mist/40 text-xs hover:text-arcana-mist/60 transition-colors"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="font-sans text-arcana-mist/30 text-xs hover:text-red-400/60 transition-colors"
    >
      Remove reading
    </button>
  );
}

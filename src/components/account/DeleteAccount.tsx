"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, ConfirmDialog } from "@josefinaestevez/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { localizedHref } from "@/lib/localized-href";
import { isAppleRelayEmail } from "@/lib/sign-in-method";

/**
 * The journal's account section: who is signed in, and how (#246; from the
 * server, so it is there on first paint), then
 * "Delete account", with a confirmation that lists what is lost (#245). Once
 * the server has deleted the user, the browser drops the session it holds
 * (it belongs to no one now) and goes home.
 */
export function DeleteAccount({ email, usesApple }: { email: string | null; usesApple: boolean }) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const { expireSession } = useAuth();
  const text = t.account;
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    setFailed(false);
    let status = 0;
    try {
      status = (await fetch("/api/account", { method: "DELETE" })).status;
    } catch {
      // Network failure: keep the dialog open and report it.
    }
    if (status === 200 || status === 401) {
      // 200: the account is gone. 401: the server sees no account behind this
      // session, either because an earlier try deleted it and its answer was
      // lost, or because the session ended. Either way the browser's session is
      // dead: drop it, even if signing out locally fails.
      try {
        await expireSession();
      } finally {
        if (status === 200) router.replace(localizedHref("/", language));
        // The journal sends a signed-out reader to sign in.
        router.refresh();
      }
      return;
    }
    setDeleting(false);
    setFailed(true);
  }

  return (
    <section aria-labelledby="account-heading" className="border-t border-arcana-mist/10 pt-8 space-y-3">
      <h2 id="account-heading" className="font-serif text-arcana-parchment text-xl">
        {text.heading}
      </h2>
      {email && (
        <div className="space-y-1 font-sans text-arcana-mist text-sm break-words">
          {/* Apple's guidelines: say how the reader signed in, and let them see a relay address. */}
          <p>
            {/* Inter's contextual alternates draw the "x" in "3x9" as "×": keep an address as typed. */}
            {text.signedInAs.split("{email}").map((part, i) =>
              i === 0 ? (
                part
              ) : (
                <Fragment key={i}>
                  <span className="[font-feature-settings:'calt'_0]">{email}</span>
                  {part}
                </Fragment>
              )
            )}
            {usesApple && ` ${text.usingApple}`}
          </p>
          {isAppleRelayEmail(email) && <p className="text-arcana-muted">{text.relayEmail}</p>}
        </div>
      )}
      <p className="font-sans text-arcana-muted text-sm">{text.intro}</p>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="font-sans text-arcana-muted text-xs hover:text-arcana-danger transition-colors"
      >
        {text.deleteAccount}
      </button>
      <ConfirmDialog
        open={confirming}
        title={text.confirmTitle}
        body={
          <>
            <ul className="list-disc pl-5 space-y-1">
              {text.confirmLost.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="mt-3">{text.confirmFinal}</p>
          </>
        }
        confirmLabel={text.confirmYes}
        cancelLabel={text.cancel}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          setConfirming(false);
          setFailed(false);
        }}
      >
        <Alert appearance="inline">{failed ? text.deleteError : null}</Alert>
      </ConfirmDialog>
    </section>
  );
}

"use client";

import { useEffect } from "react";

/**
 * Asks before the page's content is lost: on reload or closing the tab (the
 * browser's own warning), and on following a link in the app (`message`). The
 * browser's Back button is not covered; the App Router can't hold it.
 */
export function useLeaveWarning(active: boolean, stillNeeded: () => boolean, message: string) {
  useEffect(() => {
    if (!active) return;

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (stillNeeded()) event.preventDefault();
    };
    // Capture phase: runs before Next's Link, which leaves a prevented click alone.
    const onClick = (event: MouseEvent) => {
      // Modified and middle clicks open elsewhere; this page stays.
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const to = new URL(link.href, window.location.href);
      // Another site unloads the page, so beforeunload asks.
      if (to.origin !== window.location.origin || to.pathname === window.location.pathname) return;
      if (stillNeeded() && !window.confirm(message)) event.preventDefault();
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [active, stillNeeded, message]);
}

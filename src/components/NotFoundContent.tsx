import Link from "next/link";
import { buttonVariants } from "@josefinaestevez/ui";

export interface NotFoundContentProps {
  title: string;
  message: string;
  homeLabel: string;
  homeHref: string;
  /** Optional second link, shown under the main one. Needs both label and href. */
  secondaryLabel?: string;
  secondaryHref?: string;
}

export const secondaryLinkClass =
  "font-sans text-xs uppercase tracking-widest text-arcana-mist/60 hover:text-arcana-mist transition-colors";

/**
 * The body of a "not found" page: heading, short message and a link back.
 * Presentational only (text comes in as props), so it can move to the shared
 * ui library (josefinaestevez/ui#39). The caller provides the `main` landmark.
 */
export function NotFoundContent({
  title,
  message,
  homeLabel,
  homeHref,
  secondaryLabel,
  secondaryHref,
}: NotFoundContentProps) {
  return (
    <div className="flex flex-col items-center text-center py-20 space-y-6">
      <p className="font-serif text-arcana-accent/40 text-5xl select-none" aria-hidden="true">
        ✦
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-arcana-parchment tracking-wide">{title}</h1>
      <p className="font-sans text-arcana-mist/70 text-sm max-w-sm leading-relaxed">{message}</p>
      <div className="flex flex-col items-center gap-4">
        <Link href={homeHref} className={buttonVariants()}>
          {homeLabel}
        </Link>
        {secondaryLabel && secondaryHref && (
          <Link href={secondaryHref} className={secondaryLinkClass}>
            {secondaryLabel}
          </Link>
        )}
      </div>
    </div>
  );
}

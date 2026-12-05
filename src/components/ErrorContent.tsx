"use client";

import Link from "next/link";
import { Button } from "@josefinaestevez/ui";
import { secondaryLinkClass } from "./NotFoundContent";

export interface ErrorContentProps {
  title: string;
  message: string;
  retryLabel: string;
  onRetry: () => void;
  homeLabel: string;
  homeHref: string;
}

/**
 * The body of an error page, laid out like NotFoundContent: heading, short
 * message, a retry button and a link home. Presentational only; the caller
 * provides the `main` landmark.
 */
export function ErrorContent({ title, message, retryLabel, onRetry, homeLabel, homeHref }: ErrorContentProps) {
  return (
    <div className="flex flex-col items-center text-center py-20 space-y-6">
      <p className="font-serif text-arcana-accent/40 text-5xl select-none" aria-hidden="true">
        ✦
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-arcana-parchment tracking-wide">{title}</h1>
      <p role="alert" className="font-sans text-arcana-mist/70 text-sm max-w-sm leading-relaxed">
        {message}
      </p>
      <div className="flex flex-col items-center gap-4">
        <Button variant="primary" onClick={onRetry}>
          {retryLabel}
        </Button>
        <Link href={homeHref} className={secondaryLinkClass}>
          {homeLabel}
        </Link>
      </div>
    </div>
  );
}

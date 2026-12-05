import Link from "next/link";
import { buttonVariants } from "@josefinaestevez/ui";

export interface NotFoundContentProps {
  title: string;
  message: string;
  homeLabel: string;
  homeHref: string;
}

/**
 * The body of a "not found" page: heading, short message and a link back.
 * Presentational only (text comes in as props), so it can move to the shared
 * ui library (josefinaestevez/ui#39). The caller provides the `main` landmark.
 */
export function NotFoundContent({ title, message, homeLabel, homeHref }: NotFoundContentProps) {
  return (
    <div className="flex flex-col items-center text-center py-20 space-y-6">
      <p className="font-serif text-arcana-accent/40 text-5xl select-none" aria-hidden="true">
        ✦
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-arcana-parchment tracking-wide">{title}</h1>
      <p className="font-sans text-arcana-mist/70 text-sm max-w-sm leading-relaxed">{message}</p>
      <Link href={homeHref} className={buttonVariants()}>
        {homeLabel}
      </Link>
    </div>
  );
}

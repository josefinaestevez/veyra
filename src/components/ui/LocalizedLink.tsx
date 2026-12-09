"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { localizedHref } from "@/lib/localized-href";

/**
 * `next/link` for internal pages: a link to `/cards` goes to `/es/cards` when
 * the page is in Spanish. Use it for every link to a page of the app.
 */
export function LocalizedLink({ href, ...props }: ComponentProps<typeof Link>) {
  const { language } = useLanguage();
  return <Link href={typeof href === "string" ? localizedHref(href, language) : href} {...props} />;
}

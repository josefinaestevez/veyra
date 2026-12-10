"use client";

import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { usePathname } from "next/navigation";
import { Footer as SharedFooter, LanguageSwitcher, type LinkProps } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { stripLanguagePrefix } from "@/lib/localized-href";
import { supportUrl } from "@/lib/site";

const LANGUAGES = [
  { code: "en", label: "EN", name: "English" },
  { code: "es", label: "ES", name: "Español" },
] as const;

// Written out in full so Next.js can inline it into the browser bundle.
const SUPPORT_URL = supportUrl(process.env.NEXT_PUBLIC_KOFI_URL);

/** Pages of the app keep their language; the tip jar opens in a new tab, so a reading is not lost. */
function FooterAnchor({ href, children, ...props }: LinkProps) {
  const { t } = useLanguage();
  if (href.startsWith("/")) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }
  // A new tab is announced, so it doesn't come as a surprise (WCAG G201).
  return (
    <a href={href} target="_blank" rel="noopener" {...props}>
      {children}
      <span className="sr-only"> {t.opensInNewTab}</span>
    </a>
  );
}

export function Footer() {
  const pathname = stripLanguagePrefix(usePathname());
  const { selectedLanguage, setLanguage, t } = useLanguage();
  // Keep the footer from covering Feedback's submit button when it receives focus.
  const links = [
    { href: "/feedback", label: "Feedback" },
    { href: "/privacy", label: t.privacy.footerLink },
    ...(SUPPORT_URL ? [{ href: SUPPORT_URL, label: t.supportLink }] : []),
  ];
  const desktopPosition = pathname === "/feedback" ? "" : "sm:sticky sm:bottom-0";

  return (
    <SharedFooter className={`mt-auto ${desktopPosition}`} linkComponent={FooterAnchor} links={links}>
      <LanguageSwitcher languages={LANGUAGES} value={selectedLanguage} onChange={setLanguage} />
    </SharedFooter>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Footer as SharedFooter, LanguageSwitcher } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";

const LANGUAGES = [
  { code: "en", label: "EN", name: "English" },
  { code: "es", label: "ES", name: "Español" },
] as const;

export function Footer() {
  const pathname = usePathname();
  const { selectedLanguage, setLanguage, t } = useLanguage();
  // Keep the footer from covering Feedback's submit button when it receives focus.
  const links = [
    { href: "/feedback", label: "Feedback" },
    { href: "/privacy", label: t.privacy.footerLink },
  ];
  const desktopPosition = pathname === "/feedback" ? "" : "sm:sticky sm:bottom-0";

  return (
    <SharedFooter className={`mt-auto ${desktopPosition}`} linkComponent={Link} links={links}>
      <LanguageSwitcher languages={LANGUAGES} value={selectedLanguage} onChange={setLanguage} />
    </SharedFooter>
  );
}

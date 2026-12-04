"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Footer as SharedFooter, LanguageSwitcher } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";

const LANGUAGES = [
  { code: "en", label: "EN", name: "English" },
  { code: "es", label: "ES", name: "Español" },
] as const;

const FOOTER_LINKS = [{ href: "/feedback", label: "Feedback" }];

export function Footer() {
  const pathname = usePathname();
  const { language, setLanguage } = useLanguage();
  // Keep the footer from covering Feedback's submit button when it receives focus.
  const desktopPosition = pathname === "/feedback" ? "" : "sm:sticky sm:bottom-0";

  return (
    <SharedFooter
      className={`mt-auto ${desktopPosition} max-sm:px-3 max-sm:py-3`}
      linkComponent={Link}
      links={FOOTER_LINKS}
    >
      <LanguageSwitcher languages={LANGUAGES} value={language} onChange={setLanguage} />
    </SharedFooter>
  );
}

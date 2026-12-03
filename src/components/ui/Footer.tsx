"use client";

import Link from "next/link";
import { Footer as SharedFooter, LanguageSwitcher, MORE_BY_JOSEFINA } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";

const LANGUAGES = [
  { code: "en", label: "EN", name: "English" },
  { code: "es", label: "ES", name: "Español" },
] as const;

const MORE_PROJECTS = MORE_BY_JOSEFINA.filter(({ label }) => label !== "Veyra");
const FOOTER_LINKS = [{ href: "/feedback", label: "Feedback" }];

export function Footer() {
  const { language, setLanguage } = useLanguage();

  return (
    <SharedFooter
      className="mt-auto sm:sticky sm:bottom-0 max-sm:gap-x-2 max-sm:px-3 max-sm:py-3 max-sm:[&>div:last-child]:gap-x-2 max-sm:[&_nav]:gap-1.5 max-sm:[&_ul]:gap-1.5"
      linkComponent={Link}
      links={FOOTER_LINKS}
      moreBy={MORE_PROJECTS}
    >
      <LanguageSwitcher languages={LANGUAGES} value={language} onChange={setLanguage} />
    </SharedFooter>
  );
}

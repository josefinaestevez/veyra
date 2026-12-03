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
      className="sticky bottom-0 mt-auto"
      linkComponent={Link}
      links={FOOTER_LINKS}
      moreBy={MORE_PROJECTS}
    >
      <LanguageSwitcher languages={LANGUAGES} value={language} onChange={setLanguage} />
    </SharedFooter>
  );
}

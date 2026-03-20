"use client";

import Link from "next/link";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Footer() {
  return (
    <footer className="flex items-center justify-between px-6 py-4 border-t border-arcana-gold/10 text-arcana-mist/40">
      <LanguageSwitcher />
      <Link
        href="/feedback"
        className="font-sans text-xs uppercase tracking-widest hover:text-arcana-mist transition-colors"
      >
        Feedback
      </Link>
    </footer>
  );
}

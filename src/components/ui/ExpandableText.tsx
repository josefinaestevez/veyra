"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

interface ExpandableTextProps {
  short: string;
  long: string;
}

export function ExpandableText({ short, long }: ExpandableTextProps) {
  const [expanded, setExpanded] = useState(false);
  const { t } = useLanguage();

  return (
    <div className="text-center space-y-2">
      <p className="font-sans text-arcana-parchment/70 text-sm leading-relaxed">
        {expanded ? long : short}
      </p>
      <button
        onClick={() => setExpanded((prev) => !prev)}
        className="font-sans text-xs text-arcana-gold/60 hover:text-arcana-gold transition-colors underline underline-offset-2"
      >
        {expanded ? t.expandable.less : t.expandable.more}
      </button>
    </div>
  );
}

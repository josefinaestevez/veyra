import type { Metadata } from "next";
import { MAJOR_ARCANA } from "@/constants/majorArcana";
import { WANDS, CUPS, SWORDS, PENTACLES } from "@/constants/minorArcana";
import { alternatesFor, openGraphFor, twitterFor } from "@/lib/alternates";
import { getRequestLanguage } from "@/lib/request-language";
import { translations } from "@/lib/translations";
import { CardBrowser } from "./CardBrowser";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage();
  const { cards } = translations[language];
  return {
    title: cards.title,
    description: cards.metaDescription,
    alternates: alternatesFor("/cards", language),
    openGraph: openGraphFor("/cards", language, { title: cards.title, description: cards.metaDescription }),
    twitter: twitterFor({ title: cards.title, description: cards.metaDescription }),
  };
}

const sections = [
  { key: "major", cards: MAJOR_ARCANA },
  { key: "wands", cards: WANDS },
  { key: "cups", cards: CUPS },
  { key: "swords", cards: SWORDS },
  { key: "pentacles", cards: PENTACLES },
];

export default function TarotPage() {
  return <CardBrowser sections={sections} />;
}

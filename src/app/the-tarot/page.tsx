import type { Metadata } from "next";
import { MAJOR_ARCANA } from "@/constants/majorArcana";
import { WANDS, CUPS, SWORDS, PENTACLES } from "@/constants/minorArcana";
import { CardBrowser } from "./CardBrowser";

export const metadata: Metadata = {
  title: "The Tarot — All 78 Cards | Veyra",
  description:
    "Browse all 78 tarot cards — Major Arcana and Minor Arcana. Explore meanings, keywords, and symbolism for every card.",
};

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

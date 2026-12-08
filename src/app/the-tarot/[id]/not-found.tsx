import type { Metadata } from "next";
import { translations } from "@/lib/translations";
import { getRequestLanguage } from "@/lib/request-language";
import { CardNotFoundPage } from "@/components/cards/CardNotFoundPage";

export async function generateMetadata(): Promise<Metadata> {
  const { pageMeta } = translations[await getRequestLanguage()];
  return { ...pageMeta.cardNotFound };
}

/** Unknown card id. */
export default function CardNotFound() {
  return <CardNotFoundPage />;
}

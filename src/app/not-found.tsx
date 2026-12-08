import type { Metadata } from "next";
import { translations } from "@/lib/translations";
import { getRequestLanguage } from "@/lib/request-language";
import { NotFoundPage } from "@/components/NotFoundPage";

export async function generateMetadata(): Promise<Metadata> {
  const { pageMeta } = translations[await getRequestLanguage()];
  return { ...pageMeta.notFound };
}

/** Unknown URLs, and any notFound() without a closer not-found page. */
export default function NotFound() {
  return <NotFoundPage />;
}

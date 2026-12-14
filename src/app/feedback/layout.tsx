import type { Metadata } from "next";
import { translations } from "@/lib/translations";
import { getRequestLanguage } from "@/lib/request-language";
import { HeaderLayout } from "@/components/ui/HeaderLayout";

export async function generateMetadata(): Promise<Metadata> {
  const { pageMeta } = translations[await getRequestLanguage()];
  // Kept out of search results, but crawlable so the noindex is read (#269).
  return { ...pageMeta.feedback, robots: { index: false, follow: true } };
}

export default function FeedbackLayout({ children }: { children: React.ReactNode }) {
  return <HeaderLayout>{children}</HeaderLayout>;
}

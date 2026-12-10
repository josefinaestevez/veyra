import type { Metadata } from "next";
import { alternatesFor, openGraphFor, twitterFor } from "@/lib/alternates";
import { translations } from "@/lib/translations";
import { getRequestLanguage } from "@/lib/request-language";
import { HeaderLayout } from "@/components/ui/HeaderLayout";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage();
  const { pageMeta } = translations[language];
  return {
    ...pageMeta.privacy,
    alternates: alternatesFor("/privacy", language),
    openGraph: openGraphFor("/privacy", language, pageMeta.privacy),
    twitter: twitterFor(pageMeta.privacy),
  };
}

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <HeaderLayout>{children}</HeaderLayout>;
}

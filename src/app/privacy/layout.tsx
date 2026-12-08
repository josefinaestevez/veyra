import type { Metadata } from "next";
import { translations } from "@/lib/translations";
import { getRequestLanguage } from "@/lib/request-language";
import { HeaderLayout } from "@/components/ui/HeaderLayout";

export async function generateMetadata(): Promise<Metadata> {
  const { pageMeta } = translations[await getRequestLanguage()];
  return { ...pageMeta.privacy };
}

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <HeaderLayout>{children}</HeaderLayout>;
}

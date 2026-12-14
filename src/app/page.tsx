import type { Metadata } from "next";
import { HomeContent } from "@/components/home/HomeContent";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, alternatesFor, openGraphFor } from "@/lib/alternates";
import { getRequestLanguage } from "@/lib/request-language";
import { translations } from "@/lib/translations";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage();
  const { siteMeta } = translations[language];
  return {
    alternates: alternatesFor("/", language),
    openGraph: openGraphFor("/", language, { title: siteMeta.title, description: siteMeta.description }),
  };
}

export default async function Home() {
  const language = await getRequestLanguage();
  const { siteMeta } = translations[language];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Lucero Tarot",
          url: absoluteUrl("/", language),
          inLanguage: language,
          description: siteMeta.description,
        }}
      />
      <HomeContent />
    </>
  );
}

import type { Metadata } from "next";
import { HomeContent } from "@/components/home/HomeContent";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, alternatesFor, openGraphFor } from "@/lib/alternates";
import { BASE_URL } from "@/lib/site";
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
          // Site-name hints for search results, on a host that still has the old name (#268).
          alternateName: ["Lucero"],
          url: absoluteUrl("/", language),
          inLanguage: language,
          description: siteMeta.description,
        }}
      />
      {/* Top level, where Google looks for the brand's logo (#268). */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Lucero Tarot",
          url: BASE_URL,
          logo: `${BASE_URL}/icons/icon-512.png`,
        }}
      />
      <HomeContent />
    </>
  );
}

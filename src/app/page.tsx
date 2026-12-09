import type { Metadata } from "next";
import { HomeContent } from "@/components/home/HomeContent";
import { JsonLd } from "@/components/JsonLd";
import { getRequestLanguage } from "@/lib/request-language";
import { BASE_URL } from "@/lib/site";
import { translations } from "@/lib/translations";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const { siteMeta } = translations[await getRequestLanguage()];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Veyra",
          url: BASE_URL,
          description: siteMeta.description,
        }}
      />
      <HomeContent />
    </>
  );
}

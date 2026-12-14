import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Providers } from "@/components/Providers";
import { Footer } from "@/components/ui/Footer";
import { OG_LOCALES } from "@/lib/alternates";
import { getRequestLanguage } from "@/lib/request-language";
import { BASE_URL } from "@/lib/site";
import { translations } from "@/lib/translations";
import { fontVariables } from "./fonts";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage();
  const { siteMeta } = translations[language];
  return {
    metadataBase: new URL(BASE_URL),
    // Pages set their own title; the template adds the app name, e.g. "The Tarot · Lucero Tarot".
    // The default title and description, and the tarot pages' titles, follow the language; other page titles are English.
    title: { default: siteMeta.title, template: "%s · Lucero Tarot" },
    description: siteMeta.description,
    appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Lucero Tarot" },
    openGraph: {
      title: siteMeta.title,
      description: siteMeta.description,
      locale: OG_LOCALES[language],
      siteName: "Lucero Tarot",
      type: "website",
    },
    twitter: { card: "summary_large_image", title: siteMeta.title, description: siteMeta.description },
  };
}

export const viewport: Viewport = {
  themeColor: "#0E1116",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const language = await getRequestLanguage();
  return (
    <html lang={language} className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Providers language={language}>
          {children}
          <Footer />
        </Providers>
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}

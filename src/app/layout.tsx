import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Providers } from "@/components/Providers";
import { Footer } from "@/components/ui/Footer";
import { getRequestLanguage } from "@/lib/request-language";
import { translations } from "@/lib/translations";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const BASE_URL = process.env.NEXT_PUBLIC_URL ?? "https://veyra-one.vercel.app";

export async function generateMetadata(): Promise<Metadata> {
  const { siteMeta } = translations[await getRequestLanguage()];
  return {
    metadataBase: new URL(BASE_URL),
    // Pages set their own title; the template adds the app name, e.g. "The Tarot · Veyra".
    // The default title and description, and the tarot pages' titles, follow the language; other page titles are English.
    title: { default: siteMeta.title, template: "%s · Veyra" },
    description: siteMeta.description,
    appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Veyra" },
    openGraph: {
      title: siteMeta.title,
      description: siteMeta.description,
      url: BASE_URL,
      siteName: "Veyra",
      type: "website",
    },
    twitter: { card: "summary_large_image", title: siteMeta.title, description: siteMeta.description },
  };
}

export const viewport: Viewport = {
  themeColor: "#0D0D0F",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const language = await getRequestLanguage();
  return (
    <html lang={language} className={`${cormorant.variable} ${inter.variable} h-full antialiased`}>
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

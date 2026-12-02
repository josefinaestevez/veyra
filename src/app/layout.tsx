import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Providers } from "@/components/Providers";
import { Footer } from "@/components/ui/Footer";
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

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: "Veyra — Tarot for Self-Reflection",
  description:
    "A 3-card tarot reading to help you explore your current emotions, patterns, and possibilities. Not fortune-telling — self-knowledge.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Veyra",
  },
  openGraph: {
    title: "Veyra — Tarot for Self-Reflection",
    description:
      "A 3-card tarot reading to help you explore your current emotions, patterns, and possibilities. Not fortune-telling — self-knowledge.",
    url: BASE_URL,
    siteName: "Veyra",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Veyra — Tarot for Self-Reflection",
    description:
      "A 3-card tarot reading to help you explore your current emotions, patterns, and possibilities. Not fortune-telling — self-knowledge.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-arcana-ink text-arcana-parchment pb-14">
        <Providers>
          {children}
          <Footer />
        </Providers>
      </body>
      {process.env.NEXT_PUBLIC_GA_ID && (
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
      )}
    </html>
  );
}

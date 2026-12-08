import { Cormorant_Garamond, Inter } from "next/font/google";

/** The site's typefaces, shared by the root layout and the root error page. */
export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/** The classes that define the font variables; put them on `<html>`. */
export const fontVariables = `${cormorant.variable} ${inter.variable}`;

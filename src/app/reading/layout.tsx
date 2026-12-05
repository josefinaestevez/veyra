import type { Metadata } from "next";
import { HeaderLayout } from "@/components/ui/HeaderLayout";

export const metadata: Metadata = {
  title: "Your Reading",
  description:
    "Set an intention, draw three cards, and receive a reflective reading about your past, present, and future.",
};

export default function ReadingLayout({ children }: { children: React.ReactNode }) {
  return <HeaderLayout>{children}</HeaderLayout>;
}

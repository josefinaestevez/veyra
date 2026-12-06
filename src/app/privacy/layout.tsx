import type { Metadata } from "next";
import { HeaderLayout } from "@/components/ui/HeaderLayout";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Veyra collects, where it goes and what it does not do with your data.",
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <HeaderLayout>{children}</HeaderLayout>;
}

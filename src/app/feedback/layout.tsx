import type { Metadata } from "next";
import { HeaderLayout } from "@/components/ui/HeaderLayout";

export const metadata: Metadata = {
  title: "Feedback",
  description: "Report a bug, suggest an idea, or tell us how Veyra feels to use.",
};

export default function FeedbackLayout({ children }: { children: React.ReactNode }) {
  return <HeaderLayout>{children}</HeaderLayout>;
}

import type { Metadata } from "next";
import { HeaderLayout } from "@/components/ui/HeaderLayout";
import { JournalNotice } from "@/components/journal/JournalNotice";

export const metadata: Metadata = { title: "Reading Not Found" };

/** Shown for a missing reading, or one that belongs to someone else (RLS hides it). */
export default function JournalEntryNotFound() {
  return (
    <HeaderLayout>
      <main className="max-w-2xl mx-auto px-6 py-16">
        <JournalNotice kind="entryNotFound" showBackLink isPageTitle />
      </main>
    </HeaderLayout>
  );
}

import { HeaderLayout } from "@/components/ui/HeaderLayout";
import { LessonProgressProvider } from "@/components/lessons/LessonProgressProvider";

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return (
    <HeaderLayout>
      <LessonProgressProvider>{children}</LessonProgressProvider>
    </HeaderLayout>
  );
}

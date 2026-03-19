import { Header } from "@/components/ui/Header";

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <div className="pt-16">{children}</div>
    </>
  );
}

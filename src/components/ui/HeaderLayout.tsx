import { Header } from "./Header";

export function HeaderLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <div className="pt-28 sm:pt-16">{children}</div>
    </>
  );
}

import Link from "next/link";

interface NavLinkProps {
  href: string;
  children: React.ReactNode;
}

export function NavLink({ href, children }: NavLinkProps) {
  return (
    <Link
      href={href}
      className="font-sans text-arcana-mist/60 text-xs uppercase tracking-widest hover:text-arcana-mist transition-colors"
    >
      {children}
    </Link>
  );
}

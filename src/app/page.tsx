import Link from "next/link";
import { Button } from "@/components/ui/Button";

/**
 * Home page — Server Component.
 * No JS bundle shipped beyond the Next.js runtime.
 */
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center min-h-screen px-6 py-20 text-center">
      {/* Decorative star */}
      <div className="mb-8 text-arcana-gold/40 text-5xl font-serif select-none">✦</div>

      {/* App name */}
      <h1 className="font-serif text-6xl sm:text-7xl text-arcana-parchment tracking-wide mb-4">
        Veyra
      </h1>

      {/* Tagline */}
      <p className="font-serif text-arcana-parchment/80 text-xl sm:text-2xl mb-5 max-w-sm italic">
        Know thyself through the wisdom of the cards
      </p>

      {/* Description */}
      <p className="font-sans text-arcana-mist/70 text-sm max-w-sm leading-relaxed mb-10">
        The tarot is not a window into the future — it is a mirror for the present.
        Each card carries centuries of symbolic wisdom, offering language for what
        lives beneath the surface: your patterns, tensions, and unspoken truths.
        This is a space for honest self-reflection, not prophecy.
      </p>

      {/* CTA */}
      <Link href="/reading">
        <Button size="lg">Begin Your Reading</Button>
      </Link>

      {/* Footer note */}
      <p className="mt-16 font-sans text-arcana-mist/40 text-xs max-w-xs">
        22 Major Arcana &middot; 3-card spread &middot; For self-knowledge, not fortune-telling
      </p>
    </main>
  );
}

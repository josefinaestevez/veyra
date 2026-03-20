"use client";

import { useLanguage } from "@/contexts/LanguageContext";

const PARTICLES = [
  { left: 10, size: 10, duration: 3.2, delay: 0.0, symbol: "✦" },
  { left: 20, size:  7, duration: 4.1, delay: 0.6, symbol: "·" },
  { left: 32, size: 12, duration: 3.6, delay: 1.2, symbol: "✦" },
  { left: 45, size:  6, duration: 4.8, delay: 0.3, symbol: "·" },
  { left: 55, size: 14, duration: 3.0, delay: 1.8, symbol: "✦" },
  { left: 65, size:  8, duration: 4.3, delay: 0.9, symbol: "·" },
  { left: 75, size: 10, duration: 3.8, delay: 0.4, symbol: "✦" },
  { left: 85, size:  6, duration: 4.5, delay: 1.5, symbol: "·" },
  { left: 90, size: 11, duration: 3.3, delay: 2.1, symbol: "✦" },
  { left: 38, size:  7, duration: 4.0, delay: 2.5, symbol: "·" },
  { left: 58, size:  9, duration: 3.5, delay: 0.7, symbol: "✦" },
  { left: 25, size:  5, duration: 4.7, delay: 1.9, symbol: "·" },
];

export function ReadingLoader() {
  const { t } = useLanguage();

  return (
    <div className="relative flex flex-col items-center justify-center gap-8 w-full h-64 overflow-hidden">
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="absolute top-0 text-arcana-gold select-none pointer-events-none"
          style={{
            left: `${p.left}%`,
            fontSize: `${p.size}px`,
            animation: `float-down ${p.duration}s ease-in-out ${p.delay}s infinite`,
          }}
        >
          {p.symbol}
        </span>
      ))}

      <span
        className="font-serif text-arcana-gold text-5xl select-none"
        style={{ animation: "pulse-glow 2s ease-in-out infinite" }}
      >
        ✦
      </span>

      <div className="flex flex-col items-center gap-2">
        <p className="font-sans text-arcana-mist text-sm tracking-wide">
          {t.reading.loadingLabel}
        </p>
        <p className="font-sans text-arcana-mist/40 text-xs">
          {t.reading.loadingSubtext}
        </p>
      </div>
    </div>
  );
}

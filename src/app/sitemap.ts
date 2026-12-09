import type { MetadataRoute } from "next";
import { LESSONS } from "@/constants/lessons";
import { ALL_CARDS } from "@/lib/cards";

const BASE_URL = process.env.NEXT_PUBLIC_URL ?? "https://veyra-one.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const cardPages: MetadataRoute.Sitemap = ALL_CARDS.map((card) => ({
    url: `${BASE_URL}/the-tarot/${card.id}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const lessonPages: MetadataRoute.Sitemap = LESSONS.map((lesson) => ({
    url: `${BASE_URL}/learn/${lesson.id}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    { url: BASE_URL, changeFrequency: "monthly", priority: 1.0 },
    { url: `${BASE_URL}/the-tarot`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/learn`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    ...lessonPages,
    ...cardPages,
  ];
}

import type { MetadataRoute } from "next";
import { LESSONS } from "@/constants/lessons";
import { isLockedLesson } from "@/constants/lesson-access";
import { ALL_CARDS } from "@/lib/cards";
import { absoluteUrl, alternatesFor } from "@/lib/alternates";

type Page = { path: string; changeFrequency: "monthly" | "yearly"; priority: number };

/** One sitemap entry per language for a page, each listing both versions as alternates. */
function entries({ path, changeFrequency, priority }: Page): MetadataRoute.Sitemap {
  const { languages } = alternatesFor(path, "en");
  return (["en", "es"] as const).map((language) => ({
    url: absoluteUrl(path, language),
    changeFrequency,
    priority,
    alternates: { languages },
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: Page[] = [
    { path: "/", changeFrequency: "monthly", priority: 1.0 },
    { path: "/cards", changeFrequency: "monthly", priority: 0.9 },
    { path: "/learn", changeFrequency: "monthly", priority: 0.9 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
    // Lessons for signed-in readers send crawlers to the sign-in page: leave them out.
    ...LESSONS.filter((lesson) => !isLockedLesson(lesson.id)).map((lesson) => ({
      path: `/learn/${lesson.id}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...ALL_CARDS.map((card) => ({ path: `/cards/${card.id}`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
  return pages.flatMap(entries);
}

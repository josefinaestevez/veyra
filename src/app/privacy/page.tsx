"use client";

import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { useLanguage } from "@/contexts/LanguageContext";
import { APPLE_SIGN_IN } from "@/lib/sign-in-method";
import { privacyParagraphs } from "@/lib/translations";

export default function PrivacyPage() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen flex flex-col items-center px-6 py-16">
      <div className="w-full max-w-lg space-y-8">
        <div className="space-y-2">
          <Link
            href="/"
            className="font-sans text-arcana-muted text-sm hover:text-arcana-mist transition-colors inline-block mb-4"
          >
            {t.privacy.backToApp}
          </Link>
          <h1 className="font-serif text-3xl text-arcana-parchment">{t.privacy.title}</h1>
          <p className="font-sans text-arcana-muted text-sm leading-relaxed">{t.privacy.intro}</p>
        </div>

        {t.privacy.sections.map((section) => (
          <section key={section.heading} className="space-y-2">
            <h2 className="font-serif text-xl text-arcana-accent">{section.heading}</h2>
            {privacyParagraphs(section.paragraphs, APPLE_SIGN_IN).map((paragraph) => (
              <p key={paragraph} className="font-sans text-arcana-mist text-sm leading-relaxed">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}

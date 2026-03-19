export interface CuratedQuestion {
  en: string;
  es: string;
}

export interface CuratedTheme {
  key: string;
  labelKey: "themeGrowth" | "themeRelationships" | "themeWork" | "themeInner";
  questions: CuratedQuestion[];
}

export const CURATED_THEMES: CuratedTheme[] = [
  {
    key: "growth",
    labelKey: "themeGrowth",
    questions: [
      {
        en: "What am I being called to release right now?",
        es: "¿Qué se me está llamando a soltar ahora mismo?",
      },
      {
        en: "What pattern am I ready to finally break?",
        es: "¿Qué patrón estoy listo para romper finalmente?",
      },
      {
        en: "What do I need to embrace in order to grow?",
        es: "¿Qué necesito abrazar para crecer?",
      },
    ],
  },
  {
    key: "relationships",
    labelKey: "themeRelationships",
    questions: [
      {
        en: "What am I bringing into my relationships that I haven't acknowledged?",
        es: "¿Qué estoy llevando a mis relaciones que no he reconocido?",
      },
      {
        en: "What do I need to say that I've been holding back?",
        es: "¿Qué necesito decir que he estado guardando?",
      },
      {
        en: "What am I seeking in others that I haven't found in myself?",
        es: "¿Qué busco en los demás que no he encontrado en mí mismo?",
      },
    ],
  },
  {
    key: "work",
    labelKey: "themeWork",
    questions: [
      {
        en: "What is blocking me from moving forward?",
        es: "¿Qué me está bloqueando para avanzar?",
      },
      {
        en: "Where am I out of alignment with what truly matters to me?",
        es: "¿Dónde estoy desalineado con lo que realmente me importa?",
      },
      {
        en: "What would I do if I trusted myself more?",
        es: "¿Qué haría si confiara más en mí mismo?",
      },
    ],
  },
  {
    key: "inner",
    labelKey: "themeInner",
    questions: [
      {
        en: "What is my intuition trying to tell me?",
        es: "¿Qué me está intentando decir mi intuición?",
      },
      {
        en: "What am I afraid to see clearly about myself?",
        es: "¿Qué tengo miedo de ver claramente sobre mí mismo?",
      },
      {
        en: "What do I need most right now?",
        es: "¿Qué necesito más ahora mismo?",
      },
    ],
  },
];

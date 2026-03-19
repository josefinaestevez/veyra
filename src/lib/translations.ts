export type Language = "en" | "es";

export interface Translations {
  feedback: {
    title: string;
    subtitle: string;
    typeBug: string;
    typeIdea: string;
    typeGeneral: string;
    messagePlaceholder: string;
    emailPlaceholder: string;
    emailNote: string;
    submit: string;
    sending: string;
    successTitle: string;
    successMessage: string;
    errorMessage: string;
    backToApp: string;
  };
  home: {
    tagline: string;
    description: string;
    cta: string;
    footerNote: string;
  };
  reading: {
    title: string;
    spreadSubtitle: string;
    drawPrompt: string;
    drawCards: string;
    spreadConfirm: string;
    getReading: string;
    loadingLabel: string;
    errorMessage: string;
    tryAgain: string;
  };
  positions: {
    past: string;
    present: string;
    future: string;
  };
  readingDisplay: {
    reflectionTitle: string;
    actionsTitle: string;
    newReading: string;
  };
  expandable: {
    more: string;
    less: string;
  };
  learn: {
    title: string;
    subtitle: string;
    majorArcana: string;
    suitWands: string;
    suitCups: string;
    suitSwords: string;
    suitPentacles: string;
    searchPlaceholder: string;
    searchEmpty: string;
    back: string;
    keywords: string;
    notFound: string;
  };
  intention: {
    title: string;
    ownQuestionLabel: string;
    ownQuestionDesc: string;
    findOneLabel: string;
    findOneDesc: string;
    blindLabel: string;
    blindDesc: string;
    quickLabel: string;
    quickDesc: string;
    ownQuestionPlaceholder: string;
    ownQuestionSubmit: string;
    back: string;
    findOnePrompt: string;
    findOnePlaceholder: string;
    findOneSubmit: string;
    pickPrompt: string;
    suggestingLabel: string;
    deckFull: string;
    deckMajor: string;
    exploreLabel: string;
    exploreDesc: string;
    themeGrowth: string;
    themeRelationships: string;
    themeWork: string;
    themeInner: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    feedback: {
      title: "Share your thoughts",
      subtitle: "Found a bug, have an idea, or just want to say something? We'd love to hear it.",
      typeBug: "Bug report",
      typeIdea: "New idea",
      typeGeneral: "General feedback",
      messagePlaceholder: "What's on your mind?",
      emailPlaceholder: "your@email.com",
      emailNote: "Optional — only if you'd like a reply",
      submit: "Send",
      sending: "Sending…",
      successTitle: "Thank you",
      successMessage: "Your message has been sent. We appreciate you taking the time.",
      errorMessage: "Something went wrong. Please try again.",
      backToApp: "← Back",
    },
    home: {
      tagline: "Know thyself through the wisdom of the cards",
      description:
        "The tarot is not a window into the future — it is a mirror for the present. Each card carries centuries of symbolic wisdom, offering language for what lives beneath the surface: your patterns, tensions, and unspoken truths. This is a space for honest self-reflection, not prophecy.",
      cta: "Begin Your Reading",
      footerNote:
        "22 Major Arcana · 3-card spread · For self-knowledge, not fortune-telling",
    },
    reading: {
      title: "Your Reading",
      spreadSubtitle: "A 3-card spread: Past · Present · Future",
      drawPrompt: "Take a breath. When you feel ready, draw your three cards.",
      drawCards: "Draw Cards",
      spreadConfirm: "These are your cards. When you're ready, receive your reading.",
      getReading: "Get My Reading",
      loadingLabel: "Interpreting your cards\u2026",
      errorMessage: "Something went wrong while fetching your reading.",
      tryAgain: "Try Again",
    },
    positions: {
      past: "Past",
      present: "Present",
      future: "Future",
    },
    readingDisplay: {
      reflectionTitle: "Questions for Reflection",
      actionsTitle: "Gentle Next Steps",
      newReading: "Start a New Reading",
    },
    expandable: {
      more: "Reflect deeper",
      less: "Step back",
    },
    learn: {
      title: "The Tarot",
      subtitle: "Seventy-eight cards. Seventy-eight mirrors.",
      majorArcana: "Major Arcana",
      suitWands: "Wands",
      suitCups: "Cups",
      suitSwords: "Swords",
      suitPentacles: "Pentacles",
      searchPlaceholder: "Search by name, keyword, or meaning…",
      searchEmpty: "No cards match your search.",
      back: "← Back to all cards",
      keywords: "Keywords",
      notFound: "Card not found.",
    },
    intention: {
      title: "How would you like to approach this reading?",
      ownQuestionLabel: "I have a question",
      ownQuestionDesc: "Type what's on your mind and let the cards speak to it.",
      findOneLabel: "Help me find one",
      findOneDesc: "Share a little context and I'll suggest three focused questions.",
      blindLabel: "Blind reading",
      blindDesc: "Draw without an intention and see what surfaces.",
      quickLabel: "Quick read",
      quickDesc: "One card. One message. Right now.",
      ownQuestionPlaceholder: "What question do you want to sit with?",
      ownQuestionSubmit: "Draw My Cards",
      back: "← Back",
      findOnePrompt: "What's on your mind? A few words is enough.",
      findOnePlaceholder: "e.g. feeling stuck at work, tension with a friend\u2026",
      findOneSubmit: "Suggest Questions",
      pickPrompt: "Which of these feels closest to what you want to explore?",
      suggestingLabel: "Finding the right questions for you\u2026",
      deckFull: "Full deck · 78 cards",
      deckMajor: "Major Arcana only · 22 cards",
      exploreLabel: "Explore questions",
      exploreDesc: "Browse curated questions by theme and pick one that resonates.",
      themeGrowth: "Growth",
      themeRelationships: "Relationships",
      themeWork: "Work & Purpose",
      themeInner: "Inner World",
    },
  },
  es: {
    feedback: {
      title: "Comparte tu opinión",
      subtitle: "¿Encontraste un error, tienes una idea o simplemente quieres decir algo? Nos encantaría escucharte.",
      typeBug: "Reporte de error",
      typeIdea: "Nueva idea",
      typeGeneral: "Comentario general",
      messagePlaceholder: "¿Qué tienes en mente?",
      emailPlaceholder: "tu@email.com",
      emailNote: "Opcional — solo si quieres una respuesta",
      submit: "Enviar",
      sending: "Enviando…",
      successTitle: "Gracias",
      successMessage: "Tu mensaje ha sido enviado. Agradecemos que te hayas tomado el tiempo.",
      errorMessage: "Algo salió mal. Por favor intenta de nuevo.",
      backToApp: "← Volver",
    },
    home: {
      tagline: "Conócete a ti mismo a través de la sabiduría de las cartas",
      description:
        "El tarot no es una ventana al futuro — es un espejo del presente. Cada carta lleva siglos de sabiduría simbólica, ofreciendo lenguaje para lo que vive bajo la superficie: tus patrones, tensiones y verdades no dichas. Este es un espacio de reflexión honesta, no de profecía.",
      cta: "Comenzar mi lectura",
      footerNote:
        "22 Arcanos Mayores · Tirada de 3 cartas · Para el autoconocimiento, no la adivinación",
    },
    reading: {
      title: "Tu Lectura",
      spreadSubtitle: "Una tirada de 3 cartas: Pasado · Presente · Futuro",
      drawPrompt: "Respira profundo. Cuando te sientas listo, saca tus tres cartas.",
      drawCards: "Sacar Cartas",
      spreadConfirm: "Estas son tus cartas. Cuando estés listo, recibe tu lectura.",
      getReading: "Obtener mi Lectura",
      loadingLabel: "Interpretando tus cartas\u2026",
      errorMessage: "Algo salió mal al obtener tu lectura.",
      tryAgain: "Intentar de nuevo",
    },
    positions: {
      past: "Pasado",
      present: "Presente",
      future: "Futuro",
    },
    readingDisplay: {
      reflectionTitle: "Preguntas para Reflexionar",
      actionsTitle: "Próximos Pasos",
      newReading: "Comenzar una Nueva Lectura",
    },
    expandable: {
      more: "Reflexionar más profundo",
      less: "Dar un paso atrás",
    },
    learn: {
      title: "El Tarot",
      subtitle: "Setenta y ocho cartas. Setenta y ocho espejos.",
      majorArcana: "Arcanos Mayores",
      suitWands: "Bastos",
      suitCups: "Copas",
      suitSwords: "Espadas",
      suitPentacles: "Oros",
      searchPlaceholder: "Buscar por nombre, palabra clave o significado…",
      searchEmpty: "Ninguna carta coincide con tu búsqueda.",
      back: "← Volver a todas las cartas",
      keywords: "Palabras clave",
      notFound: "Carta no encontrada.",
    },
    intention: {
      title: "¿Cómo quieres acercarte a esta lectura?",
      ownQuestionLabel: "Tengo una pregunta",
      ownQuestionDesc: "Escribe lo que tienes en mente y deja que las cartas hablen.",
      findOneLabel: "Ayúdame a encontrar una",
      findOneDesc: "Comparte un poco de contexto y te sugiero tres preguntas enfocadas.",
      blindLabel: "Lectura ciega",
      blindDesc: "Saca las cartas sin intención y observa lo que emerge.",
      quickLabel: "Lectura rápida",
      quickDesc: "Una carta. Un mensaje. Ahora mismo.",
      ownQuestionPlaceholder: "¿Qué pregunta quieres explorar?",
      ownQuestionSubmit: "Sacar mis Cartas",
      back: "← Volver",
      findOnePrompt: "¿Qué tienes en mente? Unas pocas palabras bastan.",
      findOnePlaceholder: "ej. me siento estancado en el trabajo, tensión con un amigo\u2026",
      findOneSubmit: "Sugerir Preguntas",
      pickPrompt: "¿Cuál de estas sientes más cercana a lo que quieres explorar?",
      suggestingLabel: "Encontrando las preguntas adecuadas para ti\u2026",
      deckFull: "Mazo completo · 78 cartas",
      deckMajor: "Solo Arcanos Mayores · 22 cartas",
      exploreLabel: "Explorar preguntas",
      exploreDesc: "Navega preguntas por tema y elige la que más resuene contigo.",
      themeGrowth: "Crecimiento",
      themeRelationships: "Relaciones",
      themeWork: "Trabajo y Propósito",
      themeInner: "Mundo Interior",
    },
  },
};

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
    privacyNote: string;
    authError: string;
    dismiss: string;
  };
  reading: {
    title: string;
    spreadSubtitle: string;
    drawPrompt: string;
    drawCards: string;
    spreadConfirm: string;
    getReading: string;
    loadingLabel: string;
    loadingSubtext: string;
    errorMessage: string;
    busyMessage: string;
    tryAgain: string;
  };
  positions: {
    past: string;
    present: string;
    future: string;
  };
  readingDisplay: {
    tagline: string;
    reflectionTitle: string;
    actionsTitle: string;
    newReading: string;
  };
  expandable: {
    more: string;
    less: string;
  };
  /** App-level 404 page (#31). */
  notFound: {
    title: string;
    message: string;
    home: string;
    library: string;
  };
  /** App-level error page (#31). */
  errorPage: {
    title: string;
    message: string;
    retry: string;
    home: string;
  };
  cardReveal: {
    /** Accessible name of a face-down card, after its position, e.g. "Past: …". */
    faceDown: string;
  };
  authModal: {
    close: string;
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
  journal: {
    loadError: string;
    entryLoadError: string;
    entryNotFound: string;
    deleteError: string;
    removeReading: string;
    removeConfirm: string;
    removeYes: string;
    removing: string;
    cancel: string;
    retry: string;
    backToJournal: string;
  };
  intention: {
    introLine1: string;
    introLine2: string;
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
    privacyNote: string;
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
      tagline: "A mirror for the present",
      description:
        "Tarot as a tool for self-reflection, clarity, and emotional insight.",
      cta: "Start your reading",
      footerNote:
        "The 22 Major Arcana · 3-card spread · Open reading or your own question · For self-knowledge, not fortune-telling",
      privacyNote: "Readings are generated with Google Gemini. Avoid sharing sensitive personal details.",
      authError: "We couldn't sign you in. Please try again.",
      dismiss: "Dismiss",
    },
    reading: {
      title: "Your Reading",
      spreadSubtitle: "A 3-card spread: Past · Present · Future",
      drawPrompt: "Take a breath. When you feel ready, draw your three cards.",
      drawCards: "Draw Cards",
      spreadConfirm: "These are your cards. When you're ready, receive your reading.",
      getReading: "Get My Reading",
      loadingLabel: "Reading what's present\u2026",
      loadingSubtext: "This may take a few seconds",
      errorMessage: "Something went wrong while fetching your reading.",
      busyMessage:
        "Veyra is resting for a moment — too many readings right now. Please try again in a minute.",
      tryAgain: "Try Again",
    },
    positions: {
      past: "Past",
      present: "Present",
      future: "Future",
    },
    readingDisplay: {
      tagline: "Take what resonates. Leave the rest.",
      reflectionTitle: "Questions to reflect on",
      actionsTitle: "Possible next steps",
      newReading: "Start a New Reading",
    },
    expandable: {
      more: "Reflect deeper",
      less: "Step back",
    },
    notFound: {
      title: "Page not found",
      message: "This page doesn't exist, or it has moved.",
      home: "Back to home",
      library: "Explore the cards",
    },
    errorPage: {
      title: "Something went wrong",
      message: "This page couldn't load right now.",
      retry: "Try again",
      home: "Back to home",
    },
    cardReveal: {
      faceDown: "face-down card, press to reveal",
    },
    authModal: {
      close: "Close",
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
    journal: {
      loadError: "We couldn't load your journal right now.",
      entryLoadError: "We couldn't open this reading right now.",
      entryNotFound: "This reading isn't in your journal. It may have been removed.",
      deleteError: "We couldn't remove this reading. Please try again.",
      removeReading: "Remove reading",
      removeConfirm: "Remove this reading?",
      removeYes: "Yes, remove",
      removing: "Removing…",
      cancel: "Cancel",
      retry: "Try again",
      backToJournal: "← Journal",
    },
    intention: {
      introLine1: "Take a moment.",
      introLine2: "This isn't about prediction — it's about seeing more clearly.",
      title: "How would you like to begin?",
      ownQuestionLabel: "With a question",
      ownQuestionDesc: "Start from something on your mind and explore it through the cards.",
      findOneLabel: "Help me find one",
      findOneDesc: "Share a little context and I'll suggest three focused questions.",
      blindLabel: "Open reading",
      blindDesc: "Let the cards speak without a question. A simple, open reflection.",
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
      deckFull: "Full deck",
      deckMajor: "Major Arcana only",
      exploreLabel: "Explore questions",
      exploreDesc: "Browse curated questions by theme and pick one that resonates.",
      themeGrowth: "Growth",
      themeRelationships: "Relationships",
      themeWork: "Work & Purpose",
      themeInner: "Inner World",
      privacyNote: "Readings are generated with Google Gemini. Avoid sharing sensitive personal details.",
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
      tagline: "Un espejo del presente",
      description:
        "El tarot como herramienta de autoconocimiento, claridad y reflexión emocional.",
      cta: "Iniciar lectura",
      footerNote:
        "Los 22 Arcanos Mayores · Tirada de 3 cartas · Lectura abierta o con tu propia pregunta · Para el autoconocimiento, no la adivinación",
      privacyNote: "Las lecturas se generan con Google Gemini. Evita compartir datos personales sensibles.",
      authError: "No pudimos iniciar tu sesión. Por favor intenta de nuevo.",
      dismiss: "Cerrar",
    },
    reading: {
      title: "Tu Lectura",
      spreadSubtitle: "Una tirada de 3 cartas: Pasado · Presente · Futuro",
      drawPrompt: "Respira profundo. Cuando te sientas listo, saca tus tres cartas.",
      drawCards: "Sacar Cartas",
      spreadConfirm: "Estas son tus cartas. Cuando estés listo, recibe tu lectura.",
      getReading: "Obtener mi Lectura",
      loadingLabel: "Leyendo lo que está presente\u2026",
      loadingSubtext: "Esto puede tardar unos segundos",
      errorMessage: "Algo salió mal al obtener tu lectura.",
      busyMessage:
        "Veyra está descansando un momento — hay demasiadas lecturas ahora. Por favor intenta de nuevo en un minuto.",
      tryAgain: "Intentar de nuevo",
    },
    positions: {
      past: "Pasado",
      present: "Presente",
      future: "Futuro",
    },
    readingDisplay: {
      tagline: "Tomá lo que resuene. Dejá el resto.",
      reflectionTitle: "Preguntas para reflexionar",
      actionsTitle: "Posibles próximos pasos",
      newReading: "Comenzar una Nueva Lectura",
    },
    expandable: {
      more: "Reflexionar más profundo",
      less: "Dar un paso atrás",
    },
    notFound: {
      title: "Página no encontrada",
      message: "Esta página no existe o se ha movido.",
      home: "Volver al inicio",
      library: "Explorar las cartas",
    },
    errorPage: {
      title: "Algo salió mal",
      message: "No se pudo cargar esta página en este momento.",
      retry: "Intentar de nuevo",
      home: "Volver al inicio",
    },
    cardReveal: {
      faceDown: "carta boca abajo, pulsa para revelarla",
    },
    authModal: {
      close: "Cerrar",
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
    journal: {
      loadError: "No pudimos cargar tu diario en este momento.",
      entryLoadError: "No pudimos abrir esta lectura en este momento.",
      entryNotFound: "Esta lectura no está en tu diario. Puede que se haya eliminado.",
      deleteError: "No pudimos eliminar esta lectura. Por favor intenta de nuevo.",
      removeReading: "Eliminar lectura",
      removeConfirm: "¿Eliminar esta lectura?",
      removeYes: "Sí, eliminar",
      removing: "Eliminando…",
      cancel: "Cancelar",
      retry: "Intentar de nuevo",
      backToJournal: "← Diario",
    },
    intention: {
      introLine1: "Tomate un momento.",
      introLine2: "No se trata de predecir, sino de ver con más claridad.",
      title: "¿Cómo querés empezar?",
      ownQuestionLabel: "Con una pregunta",
      ownQuestionDesc: "Partí de algo que tengas en mente y exploralo a través de las cartas.",
      findOneLabel: "Ayúdame a encontrar una",
      findOneDesc: "Comparte un poco de contexto y te sugiero tres preguntas enfocadas.",
      blindLabel: "Lectura abierta",
      blindDesc: "Dejá que las cartas hablen sin una pregunta previa. Una reflexión simple y abierta.",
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
      deckFull: "Mazo completo",
      deckMajor: "Solo Arcanos Mayores",
      exploreLabel: "Explorar preguntas",
      exploreDesc: "Navega preguntas por tema y elige la que más resuene contigo.",
      themeGrowth: "Crecimiento",
      themeRelationships: "Relaciones",
      themeWork: "Trabajo y Propósito",
      themeInner: "Mundo Interior",
      privacyNote: "Las lecturas se generan con Google Gemini. Evita compartir datos personales sensibles.",
    },
  },
};

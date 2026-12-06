import type { AuthErrorKey } from "./auth-errors";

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
    /** Shown when a reading or suggestion request gets no answer in time. */
    timeoutMessage: string;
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
    saveToJournal: string;
    saveRetry: string;
    /** Shown, as an alert, when saving a reading to the journal fails. */
    saveError: string;
    savedToJournal: string;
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
    signUpTitle: string;
    signInTitle: string;
    signUpSubtitle: string;
    signInSubtitle: string;
    continueWithGoogle: string;
    or: string;
    signUpTab: string;
    signInTab: string;
    email: string;
    password: string;
    createAccount: string;
    signIn: string;
    checkEmail: string;
    /** The sign-in tab's link to the reset view (#30). */
    forgotPassword: string;
    resetTitle: string;
    resetSubtitle: string;
    sendResetLink: string;
    backToSignIn: string;
    /** The same whether or not the email has an account, so it reveals neither. */
    resetSent: string;
  };
  /** /auth/reset-password, where a reset link lets the reader choose a new password (#30). */
  resetPassword: {
    title: string;
    subtitle: string;
    newPassword: string;
    confirmPassword: string;
    /** "{count}" is replaced with the minimum password length. */
    passwordHint: string;
    save: string;
    /** "{count}" is replaced with the minimum password length. */
    tooShort: string;
    mismatch: string;
    successTitle: string;
    successMessage: string;
    home: string;
    expiredTitle: string;
    expiredMessage: string;
    requestNewLink: string;
  };
  header: {
    homeLabel: string;
    journal: string;
    signIn: string;
    signOut: string;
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
    /** Shown instead of the journal (or an entry) to visitors who are signed out. */
    signInPrompt: string;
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
    /** The button that adds the next page of readings to the journal list. */
    loadMore: string;
    loadingMore: string;
    /** Shown, as an alert, when the next page could not be loaded. */
    loadMoreError: string;
    /** "{shown}" and "{total}" are replaced with the readings listed and saved. */
    showing: string;
    backToJournal: string;
    title: string;
    empty: string;
    /** "{count}" is replaced with the number of saved readings. */
    savedOne: string;
    savedMany: string;
    emptyHint: string;
    startReading: string;
    singleCard: string;
    /** "{count}" is replaced with the number of cards. */
    spread: string;
    reflectTitle: string;
    actionsTitle: string;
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
  /** Friendly, translated auth errors for the sign-in window (see auth-errors.ts). */
  authFeedback: {
    errors: Record<AuthErrorKey, string>;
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
      description: "Tarot as a tool for self-reflection, clarity, and emotional insight.",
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
      busyMessage: "Veyra is resting for a moment — too many readings right now. Please try again in a minute.",
      timeoutMessage: "Veyra took too long to answer. Please try again.",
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
      saveToJournal: "Save to journal",
      saveRetry: "Try again",
      saveError: "We couldn't save your reading. Please try again.",
      savedToJournal: "✦ Saved to your journal",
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
      signUpTitle: "Save your reading",
      signInTitle: "Welcome back",
      signUpSubtitle: "Create a free account to build your journal",
      signInSubtitle: "Sign in to access your journal",
      continueWithGoogle: "Continue with Google",
      or: "or",
      signUpTab: "Sign Up",
      signInTab: "Sign In",
      email: "Email",
      password: "Password",
      createAccount: "Create account",
      signIn: "Sign in",
      checkEmail: "Check your email for a confirmation link.",
      forgotPassword: "Forgot password?",
      resetTitle: "Reset your password",
      resetSubtitle: "Enter your email and we'll send you a link to choose a new one",
      sendResetLink: "Send reset link",
      backToSignIn: "Back to sign in",
      resetSent:
        "If there's an account for that email, we've sent a link to reset your password. Open it in this browser within an hour.",
    },
    resetPassword: {
      title: "Choose a new password",
      subtitle: "Enter your new password twice to confirm it.",
      newPassword: "New password",
      confirmPassword: "Confirm new password",
      passwordHint: "At least {count} characters.",
      save: "Save new password",
      tooShort: "Your password needs at least {count} characters.",
      mismatch: "The passwords don't match. Check that both are the same.",
      successTitle: "Password changed",
      successMessage: "Your password has been changed. Use it the next time you sign in.",
      home: "Back to home",
      expiredTitle: "This link is invalid or has expired",
      expiredMessage:
        "Password reset links work once, for an hour, and only in the browser where you asked for them. Ask for a new one and open it here.",
      requestNewLink: "Send a new link",
    },
    header: {
      homeLabel: "Veyra — return to home",
      journal: "Journal",
      signIn: "Sign in",
      signOut: "Sign out",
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
      signInPrompt: "Sign in to see your journal.",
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
      loadMore: "Load more",
      loadingMore: "Loading…",
      loadMoreError: "We couldn't load more readings. Please try again.",
      showing: "Showing {shown} of {total}",
      backToJournal: "← Journal",
      title: "Your Journal",
      empty: "No readings saved yet.",
      savedOne: "{count} reading saved",
      savedMany: "{count} readings saved",
      emptyHint: "Complete a reading and save it to see it here.",
      startReading: "Start a reading →",
      singleCard: "Single card",
      spread: "{count}-card spread",
      reflectTitle: "Reflect",
      actionsTitle: "Actions",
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
    authFeedback: {
      errors: {
        invalidCredentials: "That email and password don't match. Please try again.",
        emailNotConfirmed: "Please confirm your email first: open the link we sent you.",
        userExists: "There's already an account with this email. Try signing in instead.",
        weakPassword: "That password is too weak. Try a longer one, mixing letters, numbers and symbols.",
        invalidEmail: "That email address doesn't look right. Please check it.",
        emailRateLimit: "We've sent too many emails to this address. Please wait a few minutes and try again.",
        rateLimit: "Too many attempts. Please wait a moment and try again.",
        signupDisabled: "New accounts can't be created right now. Please try again later.",
        samePassword: "That's your current password. Please choose a different one.",
        sessionExpired: "Your session has expired. Ask for a new reset link and try again.",
        network: "We couldn't reach the server. Check your connection and try again.",
        generic: "Something went wrong. Please try again.",
      },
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
      errorMessage: "Algo salió mal. Por favor, inténtalo de nuevo.",
      backToApp: "← Volver",
    },
    home: {
      tagline: "Un espejo del presente",
      description: "El tarot como herramienta de autoconocimiento, claridad y reflexión emocional.",
      cta: "Iniciar lectura",
      footerNote:
        "Los 22 Arcanos Mayores · Tirada de 3 cartas · Lectura abierta o con tu propia pregunta · Para el autoconocimiento, no la adivinación",
      privacyNote: "Las lecturas se generan con Google Gemini. Evita compartir datos personales sensibles.",
      authError: "No pudimos iniciar tu sesión. Por favor, inténtalo de nuevo.",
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
        "Veyra está descansando un momento — hay demasiadas lecturas ahora. Por favor, inténtalo de nuevo en un minuto.",
      timeoutMessage: "Veyra ha tardado demasiado en responder. Por favor, inténtalo de nuevo.",
      tryAgain: "Intentar de nuevo",
    },
    positions: {
      past: "Pasado",
      present: "Presente",
      future: "Futuro",
    },
    readingDisplay: {
      tagline: "Toma lo que resuene. Deja el resto.",
      reflectionTitle: "Preguntas para reflexionar",
      actionsTitle: "Posibles próximos pasos",
      newReading: "Comenzar una Nueva Lectura",
      saveToJournal: "Guardar en el diario",
      saveRetry: "Intentar de nuevo",
      saveError: "No hemos podido guardar tu lectura. Por favor, inténtalo de nuevo.",
      savedToJournal: "✦ Guardada en tu diario",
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
      signUpTitle: "Guarda tu lectura",
      signInTitle: "Hola de nuevo",
      signUpSubtitle: "Crea una cuenta gratis para empezar tu diario",
      signInSubtitle: "Inicia sesión para acceder a tu diario",
      continueWithGoogle: "Continuar con Google",
      or: "o",
      signUpTab: "Crear cuenta",
      signInTab: "Iniciar sesión",
      email: "Correo electrónico",
      password: "Contraseña",
      createAccount: "Crear cuenta",
      signIn: "Iniciar sesión",
      checkEmail: "Revisa tu correo: te enviamos un enlace de confirmación.",
      forgotPassword: "¿Has olvidado tu contraseña?",
      resetTitle: "Restablece tu contraseña",
      resetSubtitle: "Escribe tu correo y te enviaremos un enlace para elegir una nueva",
      sendResetLink: "Enviar enlace",
      backToSignIn: "Volver a iniciar sesión",
      resetSent:
        "Si hay una cuenta con ese correo, te hemos enviado un enlace para restablecer tu contraseña. Ábrelo en este navegador antes de que pase una hora.",
    },
    resetPassword: {
      title: "Elige una contraseña nueva",
      subtitle: "Escribe tu contraseña nueva dos veces para confirmarla.",
      newPassword: "Contraseña nueva",
      confirmPassword: "Repite la contraseña nueva",
      passwordHint: "Al menos {count} caracteres.",
      save: "Guardar contraseña",
      tooShort: "Tu contraseña debe tener al menos {count} caracteres.",
      mismatch: "Las contraseñas no coinciden. Comprueba que las dos sean iguales.",
      successTitle: "Contraseña cambiada",
      successMessage: "Tu contraseña se ha cambiado. Úsala la próxima vez que inicies sesión.",
      home: "Volver al inicio",
      expiredTitle: "Este enlace no es válido o ha caducado",
      expiredMessage:
        "Los enlaces para restablecer la contraseña solo sirven una vez, durante una hora y en el navegador donde los pediste. Pide uno nuevo y ábrelo aquí.",
      requestNewLink: "Pedir un enlace nuevo",
    },
    header: {
      homeLabel: "Veyra — volver al inicio",
      journal: "Diario",
      signIn: "Iniciar sesión",
      signOut: "Cerrar sesión",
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
      signInPrompt: "Inicia sesión para ver tu diario.",
      loadError: "No pudimos cargar tu diario en este momento.",
      entryLoadError: "No pudimos abrir esta lectura en este momento.",
      entryNotFound: "Esta lectura no está en tu diario. Puede que se haya eliminado.",
      deleteError: "No pudimos eliminar esta lectura. Por favor, inténtalo de nuevo.",
      removeReading: "Eliminar lectura",
      removeConfirm: "¿Eliminar esta lectura?",
      removeYes: "Sí, eliminar",
      removing: "Eliminando…",
      cancel: "Cancelar",
      retry: "Intentar de nuevo",
      loadMore: "Cargar más",
      loadingMore: "Cargando…",
      loadMoreError: "No pudimos cargar más lecturas. Por favor, inténtalo de nuevo.",
      showing: "Mostrando {shown} de {total}",
      backToJournal: "← Diario",
      title: "Tu diario",
      empty: "Todavía no has guardado lecturas.",
      savedOne: "{count} lectura guardada",
      savedMany: "{count} lecturas guardadas",
      emptyHint: "Completa una lectura y guárdala para verla aquí.",
      startReading: "Comenzar una lectura →",
      singleCard: "Carta única",
      spread: "Tirada de {count} cartas",
      reflectTitle: "Reflexionar",
      actionsTitle: "Acciones",
    },
    intention: {
      introLine1: "Tómate un momento.",
      introLine2: "No se trata de predecir, sino de ver con más claridad.",
      title: "¿Cómo quieres empezar?",
      ownQuestionLabel: "Con una pregunta",
      ownQuestionDesc: "Parte de algo que tengas en mente y explóralo a través de las cartas.",
      findOneLabel: "Ayúdame a encontrar una",
      findOneDesc: "Comparte un poco de contexto y te sugiero tres preguntas enfocadas.",
      blindLabel: "Lectura abierta",
      blindDesc: "Deja que las cartas hablen sin una pregunta previa. Una reflexión simple y abierta.",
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
    authFeedback: {
      errors: {
        invalidCredentials: "El correo y la contraseña no coinciden. Inténtalo de nuevo.",
        emailNotConfirmed: "Primero confirma tu correo: abre el enlace que te enviamos.",
        userExists: "Ya existe una cuenta con este correo. Prueba a iniciar sesión.",
        weakPassword: "La contraseña es demasiado débil. Prueba con una más larga, con letras, números y símbolos.",
        invalidEmail: "Esa dirección de correo no parece válida. Revísala.",
        emailRateLimit: "Enviamos demasiados correos a esta dirección. Espera unos minutos e inténtalo de nuevo.",
        rateLimit: "Demasiados intentos. Espera un momento e inténtalo de nuevo.",
        signupDisabled: "Ahora no se pueden crear cuentas nuevas. Inténtalo más tarde.",
        samePassword: "Esa es tu contraseña actual. Elige otra distinta.",
        sessionExpired:
          "Tu sesión ha caducado. Pide un enlace nuevo para restablecer la contraseña e inténtalo de nuevo.",
        network: "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.",
        generic: "Algo salió mal. Inténtalo de nuevo.",
      },
    },
  },
};

/** Fills "{count}" in a translated string. */
export function withCount(template: string, count: number): string {
  return template.replaceAll("{count}", String(count));
}

/** "3 readings saved" / "3 lecturas guardadas". */
export function savedReadingsLabel(t: Translations, count: number): string {
  return withCount(count === 1 ? t.journal.savedOne : t.journal.savedMany, count);
}

/** The sign-in window's title, subtitle and submit button for what it shows. */
export function authModalLabels(
  t: Translations,
  view: "signup" | "signin" | "reset",
): { title: string; subtitle: string; submit: string } {
  const m = t.authModal;
  switch (view) {
    case "signup":
      return { title: m.signUpTitle, subtitle: m.signUpSubtitle, submit: m.createAccount };
    case "signin":
      return { title: m.signInTitle, subtitle: m.signInSubtitle, submit: m.signIn };
    case "reset":
      return { title: m.resetTitle, subtitle: m.resetSubtitle, submit: m.sendResetLink };
  }
}

/** "Showing 20 of 45" / "Mostrando 20 de 45". */
export function showingLabel(t: Translations, shown: number, total: number): string {
  return t.journal.showing.replaceAll("{shown}", String(shown)).replaceAll("{total}", String(total));
}

/** "Single card" or "3-card spread", in the reader's language. */
export function spreadLabel(t: Translations, count: number): string {
  return count === 1 ? t.journal.singleCard : withCount(t.journal.spread, count);
}

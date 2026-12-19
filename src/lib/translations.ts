import type { AuthErrorKey } from "./auth-errors";
import { readingTypeForCount, type ReadingType } from "./spreads";

export type Language = "en" | "es";

export interface Translations {
  /** The site's title and description for search results and link previews. */
  siteMeta: { title: string; description: string };
  feedback: {
    title: string;
    subtitle: string;
    /** The accessible name of the feedback type picker. */
    typeLabel: string;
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
    limitMessage: string;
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
    /** The same line for a single card. */
    spreadConfirmOne: string;
    getReading: string;
    /** The same button for a single card. */
    getReadingOne: string;
    loadingLabel: string;
    /** The same loading line for a single card. */
    loadingLabelOne: string;
    loadingSubtext: string;
    errorMessage: string;
    busyMessage: string;
    /** Shown when this caller is over the per-minute or per-day reading limit. */
    limitMessage: string;
    /** Shown when a reading request gets no answer in time. */
    timeoutMessage: string;
    tryAgain: string;
  };
  positions: Record<import("@/types").SpreadPosition, string>;
  readingDisplay: {
    tagline: string;
    /** Labels the reading as written by an AI, and as a prompt for reflection (the voice guide). */
    aiNote: string;
    reflectionTitle: string;
    /** Heading of the overall interpretation of a multi-card reading. */
    togetherTitle: string;
    actionsTitle: string;
    newReading: string;
    saveToJournal: string;
    saveRetry: string;
    /** Shown, as an alert, when saving a reading to the journal fails. */
    saveError: string;
    /** Shown, as an alert, when the reader has saved too many readings this hour. */
    saveLimited: string;
    leaveWarning: string;
    /** Asked when Start a new reading would drop an unsaved reading. */
    newReadingWarning: string;
    /** Shown, as an alert, when the reader's journal holds as many readings as it can. */
    journalFull: string;
    /** The link to the journal shown with `journalFull`. */
    openJournal: string;
    savedToJournal: string;
  };
  /** A reading of several cards, read one card at a time (#236). */
  readingSteps: {
    /** Shown on the opening while the reading is written. */
    preparing: string;
    /** Announced to screen readers when the reading arrives. */
    ready: string;
    yourQuestion: string;
    /** Under the face-down cards on the opening. */
    intro: string;
    begin: string;
    /** "{current}" and "{total}" are replaced with the card shown and the number of cards ("Card 2 of 7"). */
    progress: string;
    tapHint: string;
    turnOver: string;
    next: string;
    /** On the last card: on to "The cards together". */
    toTogether: string;
    back: string;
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
  /** Footer link to the tip jar, shown when NEXT_PUBLIC_KOFI_URL is set. */
  supportLink: string;
  /** Read after a link that opens in a new tab, for screen readers only. */
  opensInNewTab: string;
  privacy: {
    footerLink: string;
    /** The line under the sign-up form that links to the privacy page. */
    signUpNote: string;
    signUpNoteLink: string;
    title: string;
    intro: string;
    backToApp: string;
    /** A paragraph given as `{ appleSignIn }` shows only while Sign in with Apple is on (see privacyParagraphs). */
    sections: { heading: string; paragraphs: (string | { appleSignIn: string })[] }[];
  };
  pageMeta: Record<
    "reading" | "journal" | "journalEntry" | "privacy" | "feedback" | "resetPassword" | "signIn",
    { title: string; description: string }
  > &
    Record<"notFound" | "cardNotFound" | "lessonNotFound", { title: string }>;
  authModal: {
    close: string;
    signUpTitle: string;
    createTitle: string;
    signInTitle: string;
    signUpSubtitle: string;
    signInSubtitle: string;
    continueWithGoogle: string;
    /** One of Apple's own button titles, as Apple translates it (#246). */
    continueWithApple: string;
    or: string;
    signUpTab: string;
    /** Accessible name of the Sign Up / Sign In tab list. */
    tabsLabel: string;
    signInTab: string;
    email: string;
    password: string;
    createAccount: string;
    signIn: string;
    checkEmail: string;
    /** Sends the sign-up confirmation email again (#224). */
    resendConfirmation: string;
    /** The same whether or not the email has an unconfirmed account, so it reveals neither. */
    confirmationResent: string;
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
  lessons: {
    title: string;
    subtitle: string;
    metaDescription: string;
    /** Before a lesson's number on the list: "Lesson 1". */
    lessonLabel: string;
    /** Before a phase's number: "Phase 1". */
    phaseLabel: string;
    /** Under a phase anyone can open, and under one for signed-in readers. */
    phaseOpen: string;
    phaseAccount: string;
    /** On a locked lesson in the list, for signed-out readers. */
    signInToOpen: string;
    /** A phase's progress: "{done}" and "{total}" are replaced with its lessons marked and all its lessons. */
    phaseProgress: string;
    /** A lesson for signed-in readers, when Supabase Auth couldn't say who the reader is. */
    accessError: string;
    /** Heading of the questions at the end of a lesson. */
    promptsTitle: string;
    /** Heading of the list of cards a lesson mentions. */
    cardsTitle: string;
    startReading: string;
    /** A lesson's link to one reading type: "{type}" is replaced with its name ("Try a Daily card"). */
    tryReadingType: string;
    back: string;
    notFound: string;
    /** Accessible name of the previous/next links. */
    pagerLabel: string;
    /** The button that marks a lesson as done, and what it shows once it is. */
    markDone: string;
    done: string;
    /** "{done}" and "{total}" are replaced with the lessons marked and all lessons. */
    progressSummary: string;
    /** Shown to signed-out readers, next to a sign-in button. */
    signInToSave: string;
    saveError: string;
    loadError: string;
    retry: string;
    /** Next to a phase's title once all its lessons are done. */
    phaseFinished: string;
    /** Above the lesson list once every lesson is done. */
    courseFinished: string;
    /** At the end of a lesson whose "Mark as done" just finished its phase: "{phase}" is the phase's title. */
    phaseFinishedNote: string;
    /** A link to the first lesson not done yet: "{lesson}" is its title ("Continue with …"). */
    nextLesson: string;
    /** The weekly rhythm (#223): "{count}" weeks with practice of the last "{weeks}". Only shown when "{count}" is 1 or more. */
    rhythm: string;
    /** What counts as practice, under the rhythm. */
    rhythmHint: string;
  };
  cards: {
    title: string;
    subtitle: string;
    /** The tarot pages' meta description. */
    metaDescription: string;
    /** After a card's name in its share title: "The Fool — Tarot Card". */
    cardTitle: string;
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
    entryUnreadable: string;
    deleteError: string;
    removeReading: string;
    removeConfirm: string;
    removeYes: string;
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
  /** Deleting the whole account, at the foot of the journal (#245). */
  account: {
    heading: string;
    intro: string;
    /** "{email}" is replaced with the account's email. */
    signedInAs: string;
    /** Shown when the account can sign in with Apple. */
    usingApple: string;
    /** Shown when the email is a "Hide My Email" relay address made by Apple. */
    relayEmail: string;
    deleteAccount: string;
    confirmTitle: string;
    /** What is lost, one line each. */
    confirmLost: string[];
    confirmFinal: string;
    confirmYes: string;
    cancel: string;
    deleteError: string;
  };
  intention: {
    introLine1: string;
    introLine2: string;
    title: string;
    /** One entry per reading type (lib/spreads): its name, a line on what it's for, and its cards. */
    types: Record<ReadingType, { label: string; desc: string; meta: string }>;
    notSure: string;
    noQuestionTitle: string;
    noQuestionBody: string;
    questionLabel: string;
    optional: string;
    questionPlaceholder: string;
    startersLabel: string;
    /** Chips that start the question: `label` on the chip, `text` put in the box. */
    starters: Record<"decision" | "feeling" | "relationship", { label: string; text: string }>;
    emptyNote: string;
    submit: string;
    back: string;
    privacyNote: string;
  };
  /** Friendly, translated auth errors for the sign-in window (see auth-errors.ts). */
  authFeedback: {
    errors: Record<AuthErrorKey, string>;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    siteMeta: {
      title: "Lucero Tarot — Tarot for reflection",
      description: "Pull a card, think it through, write it down. Tarot for self-knowledge, not fortune-telling.",
    },
    feedback: {
      title: "Share your thoughts",
      subtitle: "Found a bug, have an idea, or just want to say something? We'd love to hear it.",
      typeLabel: "Kind of feedback",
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
      limitMessage: "You've sent several messages in a short time. Please try again in a few minutes.",
      backToApp: "← Back",
    },
    home: {
      tagline: "A mirror for the present",
      description: "Tarot as a tool for self-reflection, clarity, and emotional insight.",
      cta: "Start your reading",
      footerNote:
        "All 78 cards · Daily card, Reflection, Big picture or Deeper reading · With or without a question · For self-knowledge, not fortune-telling",
      privacyNote: "Readings are generated with Google Gemini. Avoid sharing sensitive personal details.",
      authError: "We couldn't sign you in. Please try again.",
      dismiss: "Dismiss",
    },
    reading: {
      title: "Your reading",
      spreadSubtitle: "A 3-card spread: Past · Present · Future",
      drawPrompt: "Take a breath. When you feel ready, draw your three cards.",
      drawCards: "Draw cards",
      spreadConfirm: "These are your cards. When you're ready, receive your reading.",
      spreadConfirmOne: "This is your card. When you're ready, receive your reading.",
      getReading: "Get my reading",
      getReadingOne: "Get my reading",
      loadingLabel: "Reading what's present\u2026",
      loadingLabelOne: "Reading what's present\u2026",
      loadingSubtext: "This may take a few seconds",
      errorMessage: "We couldn't get your reading. Please try again.",
      busyMessage: "The star is resting for a moment: many people are reading right now. Try again in a minute.",
      limitMessage:
        "You've asked for several readings in a short time. Wait a minute and try again; if it still doesn't work, try again in 24 hours.",
      timeoutMessage: "Lucero took too long to answer. Please try again.",
      tryAgain: "Try again",
    },
    positions: {
      today: "Today",
      past: "Past",
      present: "Present",
      future: "Future",
      hidden: "Hidden influences",
      obstacle: "Obstacles",
      others: "Others around you",
      advice: "Advice",
      direction: "Possible direction",
    },
    readingDisplay: {
      tagline: "Take what resonates. Leave the rest.",
      aiNote: "Written by an AI, inspired by your cards. A prompt for reflection, not a prediction.",
      reflectionTitle: "Questions to reflect on",
      togetherTitle: "The cards together",
      actionsTitle: "Possible next steps",
      newReading: "Start a new reading",
      saveToJournal: "Save to journal",
      saveRetry: "Try again",
      saveError: "We couldn't save your reading. Please try again.",
      leaveWarning: "This reading isn't saved. Leave anyway?",
      newReadingWarning: "This reading isn't saved. Discard it and start a new one?",
      saveLimited: "You've saved a lot of readings this hour. Please try again later.",
      journalFull: "Your journal is full. Delete some readings to save new ones.",
      openJournal: "Open your journal",
      savedToJournal: "✦ Saved to your journal",
    },
    readingSteps: {
      preparing: "Preparing your reading…",
      ready: "Your reading is ready.",
      yourQuestion: "Your question",
      intro: "Your cards are waiting, face down. Turn them over one at a time.",
      begin: "Begin",
      progress: "Card {current} of {total}",
      tapHint: "Tap the card to turn it over",
      turnOver: "Turn over",
      next: "Next card",
      toTogether: "See them together",
      back: "Back",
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
      message: "This page couldn't load. Please try again.",
      retry: "Try again",
      home: "Back to home",
    },
    cardReveal: {
      faceDown: "face-down card, press to reveal",
    },
    supportLink: "Support Lucero",
    opensInNewTab: "(opens in a new tab)",
    privacy: {
      footerLink: "Privacy",
      signUpNote: "How we handle your data is explained in our",
      signUpNoteLink: "privacy note",
      title: "Privacy",
      intro:
        "Lucero Tarot is a tarot app for self-reflection. This page explains in plain words what it collects, where it goes and what it does not do.",
      backToApp: "Back to Lucero",
      sections: [
        {
          heading: "Your intention and the reading",
          paragraphs: [
            "To create a reading, the intention you type (or pick) and the cards drawn are sent to Google Gemini, which writes the interpretation. On the free tier we use, Google may use prompts and responses to improve its products, and human reviewers may read them. Please do not enter sensitive personal details.",
            "If you are not signed in, your reading is not stored by Lucero. It disappears when you leave the page.",
          ],
        },
        {
          heading: "Your account and your journal",
          paragraphs: [
            "If you create an account, we keep your email and sign-in details with Supabase, which handles authentication. We never see your password in plain text.",
            {
              appleSignIn:
                "If you sign in with Apple, Apple shares your email with us, and you can choose Hide My Email so that we get a private address that forwards to yours. The first time, Apple also asks whether to share your name; Supabase keeps it with your sign-in, but Lucero doesn't use or show it. You can stop using Sign in with Apple with Lucero from your Apple Account settings.",
            },
            "If you save a reading, its intention text, cards and interpretation are stored in Supabase and tied to your account. Access rules in the database let only you read them. You can delete any reading from your journal at any time.",
            "You can also delete your whole account from the foot of your journal. That removes your sign-in, every saved reading and your course progress from the database straight away, and it can’t be undone. Copies in Supabase’s backups are deleted as those backups expire.",
          ],
        },
        {
          heading: "Feedback",
          paragraphs: [
            "If you send feedback, your message and the email you chose to add (it is optional) are emailed to us through Resend. They are not stored in Lucero's database.",
          ],
        },
        {
          heading: "Browser storage",
          paragraphs: [
            "Your language choice is kept in a small cookie (veyra-language, one year) so the page can load in your language. While you sign in or confirm your email, a reading you have not yet saved is kept in your browser for up to an hour and removed once saved. When you are signed in, Supabase keeps your session in a cookie so you stay signed in.",
            "Lucero sets no advertising or tracking cookies.",
          ],
        },
        {
          heading: "Analytics",
          paragraphs: [
            "Lucero uses Vercel Web Analytics to count visits and pages. It is cookieless and does not follow you across sites or build a profile of you.",
          ],
        },
        {
          heading: "Where data lives",
          paragraphs: [
            "The app is hosted on Vercel and its data is in Supabase. The code of Lucero is public; user data is not.",
            "To prevent abuse, a code derived from your IP address (not the address itself) is kept for up to a day in Upstash to count recent requests.",
          ],
        },
      ],
    },
    pageMeta: {
      reading: {
        title: "Your reading",
        description: "Choose a reading, add a question if you like, draw your cards, and receive a reflective reading.",
      },
      journal: { title: "Journal", description: "Your saved tarot readings." },
      journalEntry: { title: "Journal entry", description: "A saved tarot reading from your journal." },
      privacy: {
        title: "Privacy",
        description: "What Lucero collects, where it goes and what it does not do with your data.",
      },
      feedback: {
        title: "Feedback",
        description: "Report a bug, suggest an idea, or tell us how Lucero feels to use.",
      },
      resetPassword: { title: "Reset password", description: "Choose a new password for your Lucero account." },
      signIn: { title: "Sign in", description: "Sign in to Lucero to see your journal." },
      notFound: { title: "Page not found" },
      cardNotFound: { title: "Card not found" },
      lessonNotFound: { title: "Lesson not found" },
    },
    authModal: {
      close: "Close",
      signUpTitle: "Save your reading",
      createTitle: "Create your account",
      signInTitle: "Welcome back",
      signUpSubtitle: "Create a free account to build your journal",
      signInSubtitle: "Sign in to access your journal",
      continueWithGoogle: "Continue with Google",
      continueWithApple: "Continue with Apple",
      or: "or",
      signUpTab: "Sign up",
      tabsLabel: "Account",
      signInTab: "Sign in",
      email: "Email",
      password: "Password",
      createAccount: "Create account",
      signIn: "Sign in",
      checkEmail: "Check your email for a confirmation link.",
      resendConfirmation: "Send the email again",
      confirmationResent:
        "If this email is waiting to be confirmed, we've sent the link again. It can take a few minutes, so check your spam folder too.",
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
      homeLabel: "Lucero Tarot — return to home",
      journal: "Journal",
      signIn: "Sign in",
      signOut: "Sign out",
    },
    lessons: {
      title: "Learn",
      subtitle: "Read the cards for yourself.",
      metaDescription:
        "A short tarot course in phases: what tarot is, how to read one card or three, the Major Arcana, the four suits of the Minor Arcana, and your own practice.",
      lessonLabel: "Lesson",
      phaseLabel: "Phase",
      phaseOpen: "Open to everyone",
      phaseAccount: "With an account",
      signInToOpen: "Sign in to open",
      phaseProgress: "{done} of {total} done",
      accessError: "We couldn't check that you're signed in. Please try again.",
      promptsTitle: "To take with you",
      cardsTitle: "Cards in this lesson",
      startReading: "Start a reading",
      tryReadingType: "Try it: {type}",
      back: "← All lessons",
      notFound: "Lesson not found.",
      pagerLabel: "Lessons",
      markDone: "Mark as done",
      done: "Done",
      progressSummary: "{done} of {total} lessons done",
      signInToSave: "Sign in to save your progress.",
      saveError: "We couldn't save your progress. Please try again.",
      loadError: "We couldn't load your progress.",
      retry: "Try again",
      phaseFinished: "Finished",
      courseFinished: "You've finished the course.",
      phaseFinishedNote: "You've finished this phase: {phase}.",
      nextLesson: "Continue with {lesson}",
      rhythm: "You've practiced in {count} of the last {weeks} weeks.",
      rhythmHint: "A lesson marked as done or a reading saved to your journal counts as practice.",
    },
    cards: {
      title: "The cards",
      subtitle: "Seventy-eight cards. Seventy-eight mirrors.",
      metaDescription:
        "Browse all 78 tarot cards — Major Arcana and Minor Arcana. Explore meanings, keywords, and symbolism for every card.",
      cardTitle: "Tarot card",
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
      loadError: "We couldn't load your journal. Please try again.",
      entryLoadError: "We couldn't open this reading. Please try again.",
      entryNotFound: "This reading isn't in your journal. It may have been deleted.",
      entryUnreadable: "This reading is damaged and can't be shown. You can delete it from your journal.",
      deleteError: "We couldn't delete this reading. Please try again.",
      removeReading: "Delete reading",
      removeConfirm: "Delete this reading? This can’t be undone.",
      removeYes: "Yes, delete",
      cancel: "Cancel",
      retry: "Try again",
      loadMore: "Load more",
      loadingMore: "Loading…",
      loadMoreError: "We couldn't load more readings. Please try again.",
      showing: "Showing {shown} of {total}",
      backToJournal: "← Journal",
      title: "Your journal",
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
    account: {
      heading: "Your account",
      intro: "You can delete your account and everything saved with it.",
      signedInAs: "Signed in as {email}.",
      usingApple: "Using Sign in with Apple.",
      relayEmail:
        "This is the private address Apple made for you with Hide My Email. Mail sent to it reaches your own inbox, and you can find it again in your Apple Account settings, under Sign in with Apple.",
      deleteAccount: "Delete account",
      confirmTitle: "Delete your account?",
      confirmLost: [
        "Your account and how you sign in.",
        "Every reading saved in your journal.",
        "Your progress in the course.",
      ],
      confirmFinal: "This can’t be undone.",
      confirmYes: "Delete my account",
      cancel: "Cancel",
      deleteError: "We couldn't delete your account. Please try again.",
    },
    intention: {
      introLine1: "Take a moment.",
      introLine2: "This isn't about prediction — it's about seeing more clearly.",
      title: "What would you like to explore?",
      types: {
        daily: { label: "Daily card", desc: "A single card for today.", meta: "1 card" },
        reflection: { label: "Reflection", desc: "Three cards for what's on your mind.", meta: "3 cards" },
        "big-picture": {
          label: "Big picture",
          desc: "For a turning point or a new chapter.",
          meta: "3 Major Arcana",
        },
        deeper: { label: "Deeper reading", desc: "For a question with many sides.", meta: "7 cards" },
      },
      notSure: "Not sure? Start with Reflection.",
      noQuestionTitle: "You don't need a question.",
      noQuestionBody: "Many readings start without one. The cards will reflect whatever is present for you today.",
      questionLabel: "If something is on your mind, add it here",
      optional: "(optional)",
      questionPlaceholder: "A question, a situation, or just a feeling",
      startersLabel: "Ideas to start from",
      starters: {
        decision: { label: "A decision", text: "A decision I'm facing: " },
        feeling: { label: "How I feel lately", text: "How I've been feeling lately" },
        relationship: { label: "A relationship", text: "A relationship in my life: " },
      },
      emptyNote: "Left empty, you'll get an open reading.",
      submit: "Draw my cards",
      back: "← Reading types",
      privacyNote:
        "The intention you type and the cards drawn are sent to Google Gemini. On the free tier we use, Google may use prompts and responses to improve its products, and human reviewers may read them. Avoid sharing sensitive personal details.",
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
    siteMeta: {
      title: "Lucero Tarot — Tarot para reflexionar",
      description: "Saca una carta, piénsalo, escríbelo. Tarot para conocerte, no para adivinar.",
    },
    feedback: {
      title: "Comparte tu opinión",
      subtitle: "¿Has encontrado un error, tienes una idea o simplemente quieres decirnos algo? Nos encantaría leerte.",
      typeLabel: "Tipo de comentario",
      typeBug: "Informe de error",
      typeIdea: "Nueva idea",
      typeGeneral: "Comentario general",
      messagePlaceholder: "¿Qué tienes en mente?",
      emailPlaceholder: "tu@email.com",
      emailNote: "Opcional — solo si quieres una respuesta",
      submit: "Enviar",
      sending: "Enviando…",
      successTitle: "Gracias",
      successMessage: "Hemos recibido tu mensaje y lo leeremos con calma.",
      errorMessage: "Algo ha salido mal. Inténtalo de nuevo.",
      limitMessage: "Has enviado varios mensajes en poco tiempo. Vuelve a intentarlo dentro de unos minutos.",
      backToApp: "← Volver",
    },
    home: {
      tagline: "Un espejo del presente",
      description: "El tarot como herramienta de autoconocimiento, claridad y reflexión emocional.",
      cta: "Empezar una lectura",
      footerNote:
        "Las 78 cartas · Carta del día, Reflexión, Visión de conjunto o Lectura profunda · Con o sin pregunta · Para el autoconocimiento, no la adivinación",
      privacyNote: "Las lecturas se generan con Google Gemini. Evita compartir datos personales sensibles.",
      authError: "No hemos podido iniciar tu sesión. Inténtalo de nuevo.",
      dismiss: "Cerrar",
    },
    reading: {
      title: "Tu lectura",
      spreadSubtitle: "Una tirada de 3 cartas: Pasado · Presente · Futuro",
      drawPrompt: "Respira hondo. Cuando quieras, saca tus tres cartas.",
      drawCards: "Sacar cartas",
      spreadConfirm: "Estas son tus cartas. Míralas con calma antes de leerlas.",
      spreadConfirmOne: "Esta es tu carta. Mírala con calma antes de leerla.",
      getReading: "Leer mis cartas",
      getReadingOne: "Leer mi carta",
      loadingLabel: "Leyendo tus cartas\u2026",
      loadingLabelOne: "Leyendo tu carta\u2026",
      loadingSubtext: "Esto puede tardar unos segundos",
      errorMessage: "No hemos podido obtener tu lectura. Inténtalo de nuevo.",
      busyMessage: "El lucero descansa un momento: hay mucha gente leyendo ahora. Vuelve a intentarlo en un minuto.",
      limitMessage:
        "Has pedido varias lecturas en poco tiempo. Espera un minuto e inténtalo de nuevo; si sigue sin funcionar, vuelve a intentarlo en 24 horas.",
      timeoutMessage: "Lucero ha tardado demasiado en responder. Inténtalo de nuevo.",
      tryAgain: "Intentar de nuevo",
    },
    positions: {
      today: "Hoy",
      past: "Pasado",
      present: "Presente",
      future: "Futuro",
      hidden: "Lo oculto",
      obstacle: "Obstáculos",
      others: "Tu entorno",
      advice: "Consejo",
      direction: "Dirección posible",
    },
    readingDisplay: {
      tagline: "Toma lo que resuene. Deja el resto.",
      aiNote: "Escrito por una IA a partir de tus cartas. Una invitación a reflexionar, no una predicción.",
      reflectionTitle: "Preguntas para reflexionar",
      togetherTitle: "Las cartas en conjunto",
      actionsTitle: "Posibles próximos pasos",
      newReading: "Empezar una nueva lectura",
      saveToJournal: "Guardar en tu diario",
      saveRetry: "Intentar de nuevo",
      saveError: "No hemos podido guardar tu lectura. Inténtalo de nuevo.",
      leaveWarning: "No has guardado esta lectura. ¿Salir igualmente?",
      newReadingWarning: "No has guardado esta lectura. ¿Descartarla y empezar otra?",
      saveLimited: "Has guardado muchas lecturas en esta hora. Inténtalo más tarde.",
      journalFull: "Tu diario está lleno. Elimina algunas lecturas para guardar otras nuevas.",
      openJournal: "Abrir tu diario",
      savedToJournal: "✦ Guardada en tu diario",
    },
    readingSteps: {
      preparing: "Preparando tu lectura…",
      ready: "Tu lectura está lista.",
      yourQuestion: "Tu pregunta",
      intro: "Tus cartas esperan boca abajo. Dales la vuelta una a una.",
      begin: "Comenzar",
      progress: "Carta {current} de {total}",
      tapHint: "Toca la carta para darle la vuelta",
      turnOver: "Dar la vuelta",
      next: "Siguiente carta",
      toTogether: "Verlas en conjunto",
      back: "Atrás",
    },
    expandable: {
      more: "Seguir leyendo",
      less: "Leer menos",
    },
    notFound: {
      title: "Página no encontrada",
      message: "Esta página no existe o se ha movido.",
      home: "Volver al inicio",
      library: "Explorar las cartas",
    },
    errorPage: {
      title: "Algo ha salido mal",
      message: "No hemos podido cargar esta página. Inténtalo de nuevo.",
      retry: "Intentar de nuevo",
      home: "Volver al inicio",
    },
    cardReveal: {
      faceDown: "carta boca abajo, pulsa para darle la vuelta",
    },
    supportLink: "Apoya Lucero",
    opensInNewTab: "(se abre en una pestaña nueva)",
    privacy: {
      footerLink: "Privacidad",
      signUpNote: "Cómo tratamos tus datos se explica en nuestra",
      signUpNoteLink: "nota de privacidad",
      title: "Privacidad",
      intro:
        "Lucero Tarot es una aplicación de tarot para la autorreflexión. Esta página explica con palabras sencillas qué datos recoge, adónde van y qué no hace.",
      backToApp: "Volver a Lucero",
      sections: [
        {
          heading: "Tu intención y la lectura",
          paragraphs: [
            "Para crear una lectura, la intención que escribes (o eliges) y las cartas sacadas se envían a Google Gemini, que redacta la interpretación. En el plan gratuito que usamos, Google puede utilizar las consultas y respuestas para mejorar sus productos, y personas revisoras pueden leerlas. Por favor, no escribas datos personales sensibles.",
            "Si no has iniciado sesión, Lucero no guarda tu lectura. Desaparece al salir de la página.",
          ],
        },
        {
          heading: "Tu cuenta y tu diario",
          paragraphs: [
            "Si creas una cuenta, guardamos tu correo y tus datos de acceso en Supabase, que se encarga de la autenticación. Nunca vemos tu contraseña en texto plano.",
            {
              appleSignIn:
                "Si inicias sesión con Apple, Apple nos comparte tu correo, y puedes elegir Ocultar mi correo para que recibamos una dirección privada que reenvía al tuyo. La primera vez, Apple también te pregunta si quieres compartir tu nombre; Supabase lo guarda con tu acceso, pero Lucero no lo usa ni lo muestra. Puedes dejar de usar Iniciar sesión con Apple en Lucero desde los ajustes de tu cuenta de Apple.",
            },
            "Si guardas una lectura, el texto de la intención, las cartas y la interpretación se almacenan en Supabase, asociados a tu cuenta. Las reglas de acceso de la base de datos permiten que solo tú puedas leerlas. Puedes eliminar cualquier lectura de tu diario cuando quieras.",
            "También puedes eliminar tu cuenta entera desde el final de tu diario. Eso borra de la base de datos tu acceso, todas las lecturas guardadas y tu progreso en el curso al momento, y no se puede deshacer. Las copias en los respaldos de Supabase se borran cuando esos respaldos caducan.",
          ],
        },
        {
          heading: "Comentarios",
          paragraphs: [
            "Si nos envías comentarios, tu mensaje y el correo que decidas añadir (es opcional) nos llegan por email a través de Resend. No se guardan en la base de datos de Lucero.",
          ],
        },
        {
          heading: "Almacenamiento en el navegador",
          paragraphs: [
            "Tu idioma se guarda en una cookie pequeña (veyra-language, un año) para que la página cargue en tu idioma. Mientras inicias sesión o confirmas tu correo, una lectura que aún no has guardado se conserva en tu navegador hasta una hora y se borra al guardarla. Con la sesión iniciada, Supabase guarda tu sesión en una cookie para que no tengas que iniciar sesión cada vez.",
            "Lucero no usa cookies de publicidad ni de seguimiento.",
          ],
        },
        {
          heading: "Analítica",
          paragraphs: [
            "Lucero usa Vercel Web Analytics para contar visitas y páginas. No usa cookies y no te sigue entre sitios web ni crea un perfil tuyo.",
          ],
        },
        {
          heading: "Dónde están los datos",
          paragraphs: [
            "La aplicación está alojada en Vercel y sus datos están en Supabase. El código de Lucero es público; los datos de las personas usuarias no.",
            "Para evitar abusos, un código derivado de tu dirección IP (no la dirección en sí) se conserva hasta un día en Upstash para contar las peticiones recientes.",
          ],
        },
      ],
    },
    pageMeta: {
      reading: {
        title: "Tu lectura",
        description:
          "Elige una lectura, añade una pregunta si quieres, saca tus cartas y recibe una lectura para reflexionar.",
      },
      journal: { title: "Mi diario", description: "Tus lecturas de tarot guardadas." },
      journalEntry: { title: "Entrada del diario", description: "Una lectura de tarot guardada en tu diario." },
      privacy: { title: "Privacidad", description: "Qué recoge Lucero, adónde va y qué no hace con tus datos." },
      feedback: {
        title: "Tu opinión",
        description: "Informa de un error, propón una idea o cuéntanos qué te parece Lucero.",
      },
      resetPassword: {
        title: "Restablecer contraseña",
        description: "Elige una contraseña nueva para tu cuenta de Lucero.",
      },
      signIn: { title: "Iniciar sesión", description: "Inicia sesión en Lucero para ver tu diario." },
      notFound: { title: "Página no encontrada" },
      cardNotFound: { title: "Carta no encontrada" },
      lessonNotFound: { title: "Lección no encontrada" },
    },
    authModal: {
      close: "Cerrar",
      signUpTitle: "Guarda tu lectura",
      createTitle: "Crea tu cuenta",
      signInTitle: "Hola de nuevo",
      signUpSubtitle: "Crea una cuenta gratis para empezar tu diario",
      signInSubtitle: "Inicia sesión para acceder a tu diario",
      continueWithGoogle: "Continuar con Google",
      continueWithApple: "Continuar con Apple",
      or: "o",
      signUpTab: "Crear cuenta",
      tabsLabel: "Cuenta",
      signInTab: "Iniciar sesión",
      email: "Correo electrónico",
      password: "Contraseña",
      createAccount: "Crear cuenta",
      signIn: "Iniciar sesión",
      checkEmail: "Revisa tu correo: te hemos enviado un enlace de confirmación.",
      resendConfirmation: "Enviar el correo de nuevo",
      confirmationResent:
        "Si este correo está pendiente de confirmar, te hemos enviado el enlace de nuevo. Puede tardar unos minutos, así que revisa también la carpeta de spam.",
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
      homeLabel: "Lucero Tarot — volver al inicio",
      journal: "Mi diario",
      signIn: "Iniciar sesión",
      signOut: "Cerrar sesión",
    },
    lessons: {
      title: "Aprender",
      subtitle: "Aprende a leer las cartas por tu cuenta.",
      metaDescription:
        "Un curso breve de tarot por fases: qué es el tarot, cómo leer una carta o tres, los Arcanos Mayores, los cuatro palos de los Arcanos Menores y tu propia práctica.",
      lessonLabel: "Lección",
      phaseLabel: "Fase",
      phaseOpen: "Abierta a todo el mundo",
      phaseAccount: "Con una cuenta",
      signInToOpen: "Inicia sesión para abrirla",
      phaseProgress: "{done} de {total} hechas",
      accessError: "No hemos podido comprobar tu sesión. Inténtalo de nuevo.",
      promptsTitle: "Para llevarte",
      cardsTitle: "Cartas de esta lección",
      startReading: "Empezar una lectura",
      tryReadingType: "Pruébalo: {type}",
      back: "← Todas las lecciones",
      notFound: "Lección no encontrada.",
      pagerLabel: "Lecciones",
      markDone: "Marcar como hecha",
      done: "Hecha",
      progressSummary: "{done} de {total} lecciones hechas",
      signInToSave: "Inicia sesión para guardar tu progreso.",
      saveError: "No hemos podido guardar tu progreso. Inténtalo de nuevo.",
      loadError: "No hemos podido cargar tu progreso.",
      retry: "Intentar de nuevo",
      phaseFinished: "Fase terminada",
      courseFinished: "Has terminado el curso.",
      phaseFinishedNote: "Has terminado esta fase: {phase}.",
      nextLesson: "Continúa con {lesson}",
      rhythm: "Has practicado en {count} de las últimas {weeks} semanas.",
      rhythmHint: "Cuenta como práctica una lección marcada como hecha o una lectura guardada en tu diario.",
    },
    cards: {
      title: "Las cartas",
      subtitle: "Setenta y ocho cartas. Setenta y ocho espejos.",
      metaDescription:
        "Explora las 78 cartas del tarot: Arcanos Mayores y Menores. Significados, palabras clave y simbolismo de cada carta.",
      cardTitle: "Carta del tarot",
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
      loadError: "No hemos podido cargar tu diario. Inténtalo de nuevo.",
      entryLoadError: "No hemos podido abrir esta lectura. Inténtalo de nuevo.",
      entryNotFound: "Esta lectura no está en tu diario. Puede que se haya eliminado.",
      entryUnreadable: "Esta lectura está dañada y no se puede mostrar. Puedes eliminarla de tu diario.",
      deleteError: "No hemos podido eliminar esta lectura. Inténtalo de nuevo.",
      removeReading: "Eliminar lectura",
      removeConfirm: "¿Eliminar esta lectura? No se puede deshacer.",
      removeYes: "Sí, eliminar",
      cancel: "Cancelar",
      retry: "Intentar de nuevo",
      loadMore: "Cargar más",
      loadingMore: "Cargando…",
      loadMoreError: "No hemos podido cargar más lecturas. Inténtalo de nuevo.",
      showing: "Mostrando {shown} de {total}",
      backToJournal: "← Mi diario",
      title: "Tu diario",
      empty: "Todavía no has guardado lecturas.",
      savedOne: "{count} lectura guardada",
      savedMany: "{count} lecturas guardadas",
      emptyHint: "Completa una lectura y guárdala para verla aquí.",
      startReading: "Empezar una lectura →",
      singleCard: "Carta única",
      spread: "Tirada de {count} cartas",
      reflectTitle: "Preguntas para reflexionar",
      actionsTitle: "Posibles próximos pasos",
    },
    account: {
      heading: "Tu cuenta",
      intro: "Puedes eliminar tu cuenta y todo lo que has guardado en ella.",
      signedInAs: "Has iniciado sesión como {email}.",
      usingApple: "Usas Iniciar sesión con Apple.",
      relayEmail:
        "Es la dirección privada que Apple creó para ti con Ocultar mi correo. Lo que se envía a ella llega a tu propio correo, y puedes volver a encontrarla en los ajustes de tu cuenta de Apple, en Iniciar sesión con Apple.",
      deleteAccount: "Eliminar cuenta",
      confirmTitle: "¿Eliminar tu cuenta?",
      confirmLost: ["Tu cuenta y tu acceso.", "Todas las lecturas guardadas en tu diario.", "Tu progreso en el curso."],
      confirmFinal: "No se puede deshacer.",
      confirmYes: "Eliminar mi cuenta",
      cancel: "Cancelar",
      deleteError: "No hemos podido eliminar tu cuenta. Inténtalo de nuevo.",
    },
    intention: {
      introLine1: "Tómate un momento.",
      introLine2: "No se trata de predecir, sino de ver con más claridad.",
      title: "¿Sobre qué te gustaría reflexionar hoy?",
      types: {
        daily: { label: "Carta del día", desc: "Una sola carta para hoy.", meta: "1 carta" },
        reflection: { label: "Reflexión", desc: "Tres cartas para lo que tienes en mente.", meta: "3 cartas" },
        "big-picture": {
          label: "Visión de conjunto",
          desc: "Para un momento de cambio o una nueva etapa.",
          meta: "3 Arcanos Mayores",
        },
        deeper: { label: "Lectura profunda", desc: "Para una pregunta con muchas caras.", meta: "7 cartas" },
      },
      notSure: "¿No lo tienes claro? Empieza con Reflexión.",
      noQuestionTitle: "No necesitas una pregunta.",
      noQuestionBody: "Muchas lecturas empiezan sin ella. Deja que las cartas te muestren por dónde mirar.",
      questionLabel: "Si algo te ronda la cabeza, añádelo aquí",
      optional: "(opcional)",
      questionPlaceholder: "Una pregunta, una situación o solo una sensación",
      startersLabel: "Ideas para empezar",
      starters: {
        decision: { label: "Una decisión", text: "Una decisión que tengo delante: " },
        feeling: { label: "Cómo me siento", text: "Cómo me he sentido últimamente" },
        relationship: { label: "Una relación", text: "Una relación en mi vida: " },
      },
      emptyNote: "Si lo dejas vacío, tendrás una lectura abierta.",
      submit: "Sacar mis cartas",
      back: "← Tipos de lectura",
      privacyNote:
        "La intención que escribes y las cartas sacadas se envían a Google Gemini. En el plan gratuito que usamos, Google puede utilizar las consultas y respuestas para mejorar sus productos, y personas revisoras pueden leerlas. Evita compartir datos personales sensibles.",
    },
    authFeedback: {
      errors: {
        invalidCredentials: "El correo y la contraseña no coinciden. Inténtalo de nuevo.",
        emailNotConfirmed: "Primero confirma tu correo: abre el enlace que te hemos enviado.",
        userExists: "Ya existe una cuenta con este correo. Prueba a iniciar sesión.",
        weakPassword: "La contraseña es demasiado débil. Prueba con una más larga, con letras, números y símbolos.",
        invalidEmail: "Esa dirección de correo no parece válida. Revísala.",
        emailRateLimit: "Hemos enviado demasiados correos a esta dirección. Espera unos minutos e inténtalo de nuevo.",
        rateLimit: "Demasiados intentos. Espera un momento e inténtalo de nuevo.",
        signupDisabled: "Ahora no se pueden crear cuentas nuevas. Inténtalo más tarde.",
        samePassword: "Esa es tu contraseña actual. Elige otra distinta.",
        sessionExpired:
          "Tu sesión ha caducado. Pide un enlace nuevo para restablecer la contraseña e inténtalo de nuevo.",
        network: "No hemos podido conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.",
        generic: "Algo ha salido mal. Inténtalo de nuevo.",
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

/**
 * The sign-in window's title, subtitle and submit button for what it shows.
 * `savesReading`: it was opened to save one, which the sign-up title says.
 */
export function authModalLabels(
  t: Translations,
  view: "signup" | "signin" | "reset",
  savesReading = false
): { title: string; subtitle: string; submit: string } {
  const m = t.authModal;
  switch (view) {
    case "signup":
      return {
        title: savesReading ? m.signUpTitle : m.createTitle,
        subtitle: m.signUpSubtitle,
        submit: m.createAccount,
      };
    case "signin":
      return { title: m.signInTitle, subtitle: m.signInSubtitle, submit: m.signIn };
    case "reset":
      return { title: m.resetTitle, subtitle: m.resetSubtitle, submit: m.sendResetLink };
  }
}

/** "2 of 4 lessons done" / "2 de 4 lecciones hechas". */
export function progressLabel(t: Translations, done: number, total: number): string {
  return t.lessons.progressSummary.replaceAll("{done}", String(done)).replaceAll("{total}", String(total));
}

/** A phase's progress: "2 of 6 done" / "2 de 6 hechas". */
export function phaseProgressLabel(t: Translations, done: number, total: number): string {
  return t.lessons.phaseProgress.replaceAll("{done}", String(done)).replaceAll("{total}", String(total));
}

/** The weekly rhythm: "You've practiced in 3 of the last 4 weeks." */
export function rhythmLabel(t: Translations, count: number, weeks: number): string {
  return t.lessons.rhythm.replaceAll("{count}", String(count)).replaceAll("{weeks}", String(weeks));
}

/** "Showing 20 of 45" / "Mostrando 20 de 45". */
export function showingLabel(t: Translations, shown: number, total: number): string {
  return t.journal.showing.replaceAll("{shown}", String(shown)).replaceAll("{total}", String(total));
}

/** "Single card" or "3-card spread", in the reader's language. */
export function spreadLabel(t: Translations, count: number): string {
  return count === 1 ? t.journal.singleCard : withCount(t.journal.spread, count);
}

/**
 * The name of a reading: its type ("Deeper reading"). A saved reading doesn't
 * keep its type, so `type` is null there and the size names it where only one
 * type has that many cards, "3-card spread" where two do.
 */
export function readingLabel(t: Translations, type: ReadingType | null, count: number): string {
  const named = type ?? readingTypeForCount(count);
  return named ? t.intention.types[named].label : spreadLabel(t, count);
}

/**
 * A privacy section's paragraphs as shown: the ones about Sign in with Apple
 * only while its button is offered (NEXT_PUBLIC_APPLE_SIGN_IN).
 */
export function privacyParagraphs(
  paragraphs: Translations["privacy"]["sections"][number]["paragraphs"],
  appleSignIn: boolean
): string[] {
  return paragraphs.flatMap((p) => (typeof p === "string" ? [p] : appleSignIn ? [p.appleSignIn] : []));
}

/** Where the reader is in a step-by-step reading: "Card 2 of 7". */
export function stepProgress(t: Translations, current: number, total: number): string {
  return t.readingSteps.progress.replaceAll("{current}", String(current)).replaceAll("{total}", String(total));
}

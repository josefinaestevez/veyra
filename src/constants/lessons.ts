/** The tarot course: curated lessons in phases. Written by hand, in the voice of docs/voice.md. */

import { MAJOR_ARCANA_LESSONS } from "./lessons-major-arcana";
import { MINOR_ARCANA_LESSONS } from "./lessons-minor-arcana";
import { PRACTICE_LESSONS } from "./lessons-practice";
import type { ReadingType } from "@/lib/spreads";

export interface LessonText {
  title: string;
  /** One line under the title, on the lesson list and in search results. */
  summary: string;
  sections: { heading: string; paragraphs: string[] }[];
  /** Questions to take away. Optional and open: no right answers. */
  prompts: string[];
}

export interface Lesson {
  /** The lesson's address: /learn/{id}. */
  id: string;
  /** Cards the lesson mentions, linked at its end. Ids from the deck. */
  cards: string[];
  /**
   * Whether the lesson ends with a link to start a reading: `true` opens the
   * reading menu, a reading type opens that reading (`/reading?type=`).
   */
  tryReading?: true | ReadingType;
  en: LessonText;
  es: LessonText;
}

export interface PhaseText {
  title: string;
  /** One line under the phase's title on the lesson list. */
  summary: string;
}

/** A step of the course: a few lessons on one theme. Who can open them is in lesson-access.ts. */
export interface Phase {
  id: string;
  /** Lesson ids, in order. */
  lessons: string[];
  en: PhaseText;
  es: PhaseText;
}

/** The course, phase by phase. */
export const PHASES: Phase[] = [
  {
    id: "first-steps",
    lessons: ["what-tarot-is", "reading-one-card", "reading-three-cards"],
    en: { title: "First steps", summary: "What tarot is, and how to read one card or three." },
    es: { title: "Primeros pasos", summary: "Qué es el tarot y cómo leer una carta o tres." },
  },
  {
    id: "the-major-arcana",
    lessons: [
      "the-major-arcana-journey",
      "major-arcana-building-a-self",
      "major-arcana-turning-inward",
      "major-arcana-letting-go",
    ],
    en: { title: "The Major Arcana", summary: "The twenty-two cards of the big themes, read as one story." },
    es: {
      title: "Los Arcanos Mayores",
      summary: "Las veintidós cartas de los grandes temas, leídas como una sola historia.",
    },
  },
  {
    id: "the-minor-arcana",
    lessons: [
      "the-four-suits",
      "the-suit-of-wands",
      "the-suit-of-cups",
      "the-suit-of-swords",
      "the-suit-of-pentacles",
      "the-court-cards",
    ],
    en: {
      title: "The Minor Arcana",
      summary: "The four suits, their numbers and their court cards: the cards of everyday life.",
    },
    es: {
      title: "Los Arcanos Menores",
      summary: "Los cuatro palos, sus números y sus figuras: las cartas de la vida diaria.",
    },
  },
  {
    id: "your-own-practice",
    lessons: [
      "choosing-a-reading",
      "asking-a-good-question",
      "reading-for-patterns",
      "reading-the-horseshoe",
      "hard-cards-and-practice",
    ],
    en: {
      title: "Your own practice",
      summary: "Choosing a reading, asking good questions, spotting patterns and keeping a practice.",
    },
    es: {
      title: "Tu propia práctica",
      summary: "Elegir una lectura, hacer buenas preguntas, ver patrones y mantener una práctica.",
    },
  },
];

/** Every lesson, in no particular order: the course order is the phases'. */
export const ALL_LESSONS: Lesson[] = [
  {
    id: "what-tarot-is",
    cards: ["the-fool", "death", "the-world"],
    en: {
      title: "What tarot is, and isn't",
      summary: "A way to think something through, not a way to know what will happen.",
      sections: [
        {
          heading: "A deck of 78 cards",
          paragraphs: [
            "A tarot deck has 78 cards. Twenty-two of them are the Major Arcana: The Fool, The Magician, Death, The World and so on. They name big themes, like beginnings, choices and letting go.",
            "The other 56 are the Minor Arcana, in four suits: Wands, Cups, Swords and Pentacles. They are closer to everyday life: work, feelings, thoughts and money.",
            "“Arcana” comes from the Latin for “secrets”. Here it just means a group of cards.",
          ],
        },
        {
          heading: "A mirror, not a prediction",
          paragraphs: [
            "The cards don't know your future. A card gives you an image and a few ideas, and you notice what they stir up.",
            "The same card can mean different things to different people, or to you in different weeks. Take what resonates. Leave the rest.",
          ],
        },
        {
          heading: "What a reading is for",
          paragraphs: [
            "A reading is a prompt. It can help you name what you want, what you are avoiding, or one small thing you could try.",
            "A good reading often ends with a better question, not a verdict.",
          ],
        },
      ],
      prompts: ["What would you like to get from a reading?", "When has a question helped you more than an answer?"],
    },
    es: {
      title: "Qué es el tarot y qué no es",
      summary: "Una forma de pensar algo con calma, no de saber qué va a pasar.",
      sections: [
        {
          heading: "Una baraja de 78 cartas",
          paragraphs: [
            "Una baraja de tarot tiene 78 cartas. Veintidós son los Arcanos Mayores: El Loco, El Mago, La Muerte, El Mundo y el resto. Nombran grandes temas, como los comienzos, las decisiones y el soltar.",
            "Las otras 56 son los Arcanos Menores, en cuatro palos: Bastos, Copas, Espadas y Oros. Están más cerca de la vida diaria: el trabajo, lo que sientes, lo que piensas y el dinero.",
            "“Arcano” viene del latín y significa “secreto”. Aquí solo nombra un grupo de cartas.",
          ],
        },
        {
          heading: "Un espejo, no una predicción",
          paragraphs: [
            "Las cartas no conocen tu futuro. Una carta te da una imagen y unas cuantas ideas, y tú observas qué despiertan en ti.",
            "La misma carta puede significar cosas distintas para personas distintas, o para ti en semanas distintas. Toma lo que resuene. Deja el resto.",
          ],
        },
        {
          heading: "Para qué sirve una lectura",
          paragraphs: [
            "Una lectura es una invitación a pensar. Puede ayudarte a nombrar lo que quieres, lo que estás evitando o algo pequeño que podrías probar.",
            "Una buena lectura suele terminar con una pregunta mejor, no con un veredicto.",
          ],
        },
      ],
      prompts: ["¿Qué te gustaría sacar de una lectura?", "¿Cuándo te ha ayudado más una pregunta que una respuesta?"],
    },
  },
  {
    id: "reading-one-card",
    cards: ["the-fool", "the-magician"],
    en: {
      title: "Reading a single card",
      summary: "Look, notice the keywords, then ask what the card asks of you.",
      sections: [
        {
          heading: "Start with what you see",
          paragraphs: [
            "Before any meaning, look at the image. Who or what is in it? What are they doing? What mood does it carry? What do you notice first?",
            "Your first reaction is part of the reading. Write it down if you can.",
          ],
        },
        {
          heading: "Then the keywords",
          paragraphs: [
            "Each card page lists keywords. They are a starting point. Pick the one or two that catch you and leave the rest.",
          ],
        },
        {
          heading: "Then ask what it asks of you",
          paragraphs: [
            "The Fool. Keywords: beginnings, openness. In the image, a traveller steps forward with a small bag. A question to take from it: where could I take a first step without having it all figured out?",
            "The Magician. Keywords: willpower, resourcefulness. In the image, the tools of all four suits lie on a table. A question to take from it: what do I already have that I haven't used?",
          ],
        },
        {
          heading: "Keep it open",
          paragraphs: [
            "A card gives you a question, not an answer. If a meaning doesn't fit, it's fine to say so and move on.",
          ],
        },
      ],
      prompts: [
        "Pick a card from the cards page. What do you notice first?",
        "What one question does it leave you with?",
      ],
    },
    es: {
      title: "Cómo leer una sola carta",
      summary: "Mira, fíjate en las palabras clave y pregúntate qué te pide la carta.",
      sections: [
        {
          heading: "Empieza por lo que ves",
          paragraphs: [
            "Antes de buscar un significado, mira la imagen. ¿Quién o qué aparece? ¿Qué está haciendo? ¿Qué ambiente transmite? ¿Qué es lo primero que notas?",
            "Tu primera reacción forma parte de la lectura. Si puedes, anótala.",
          ],
        },
        {
          heading: "Después, las palabras clave",
          paragraphs: [
            "Cada carta tiene sus palabras clave. Son un punto de partida. Quédate con una o dos que te llamen la atención y deja el resto.",
          ],
        },
        {
          heading: "Y pregunta qué te pide",
          paragraphs: [
            "El Loco. Palabras clave: comienzos, apertura. En la imagen, una persona viajera da un paso adelante con un pequeño hatillo. Una pregunta que puedes llevarte: ¿dónde podría dar un primer paso sin tenerlo todo claro?",
            "El Mago. Palabras clave: fuerza de voluntad, ingenio. En la imagen, las herramientas de los cuatro palos descansan sobre una mesa. Una pregunta que puedes llevarte: ¿qué tengo ya que todavía no he usado?",
          ],
        },
        {
          heading: "Déjalo abierto",
          paragraphs: [
            "Una carta te da una pregunta, no una respuesta. Si un significado no te encaja, no pasa nada: puedes dejarlo y seguir.",
          ],
        },
      ],
      prompts: [
        "Elige una carta en la página de las cartas. ¿Qué es lo primero que notas?",
        "¿Con qué pregunta te deja?",
      ],
    },
  },
  {
    id: "reading-three-cards",
    cards: [],
    tryReading: "reflection",
    en: {
      title: "Reading three cards",
      summary: "Past, present and future as threads of one story, not predictions.",
      sections: [
        {
          heading: "Three positions",
          paragraphs: [
            "Veyra has four kinds of reading, from a single daily card to seven cards. Two of them, the reflection and the big picture, use three cards. Each card sits in a position: past, present or future. The position gives the card a role in the story.",
            "The reflection draws from all 78 cards. The big picture draws only from the 22 Major Arcana, for bigger turning points. The last phase of the course helps you choose between them.",
          ],
        },
        {
          heading: "Possibilities, not predictions",
          paragraphs: [
            "Past is what shaped the situation. Present is what is in play now. Future is a direction that may open if things continue as they are. It is not a fixed outcome, and you can change course.",
          ],
        },
        {
          heading: "Read them together",
          paragraphs: [
            "Read the cards from left to right, like a short story. Do they build on each other, or pull against each other? Where is the tension?",
            "A good goal is one sentence that connects the three.",
          ],
        },
        {
          heading: "Try it",
          paragraphs: [
            "Start a reflection. Add a question if you have one, or leave it empty for an open reading. Read your three cards on your own first. Then compare with the reading Veyra gives you, and see where you agree.",
          ],
        },
      ],
      prompts: ["Which card surprised you most in its position?", "What sentence connects your three cards?"],
    },
    es: {
      title: "Cómo leer tres cartas",
      summary: "Pasado, presente y futuro como hilos de una misma historia, no como predicciones.",
      sections: [
        {
          heading: "Tres posiciones",
          paragraphs: [
            "Veyra tiene cuatro tipos de lectura, desde una sola carta del día hasta siete cartas. Dos de ellos, la reflexión y la visión de conjunto, usan tres cartas. Cada una ocupa una posición: pasado, presente o futuro. La posición le da a la carta un papel en la historia.",
            "La reflexión saca cartas de las 78. La visión de conjunto solo saca cartas de los 22 Arcanos Mayores, para los grandes momentos de cambio. La última fase del curso te ayuda a elegir entre ellas.",
          ],
        },
        {
          heading: "Posibilidades, no predicciones",
          paragraphs: [
            "El pasado es lo que dio forma a la situación. El presente es lo que está en juego ahora. El futuro es una dirección que puede abrirse si las cosas siguen como están. No es un resultado fijo, y puedes cambiar de rumbo.",
          ],
        },
        {
          heading: "Léelas juntas",
          paragraphs: [
            "Lee las cartas de izquierda a derecha, como un relato corto. ¿Se apoyan unas en otras o tiran en direcciones distintas? ¿Dónde está la tensión?",
            "Un buen objetivo es una frase que conecte las tres.",
          ],
        },
        {
          heading: "Pruébalo",
          paragraphs: [
            "Empieza una reflexión. Añade una pregunta si tienes una, o déjala vacía para una lectura abierta. Lee primero tus tres cartas por tu cuenta. Después compáralas con la lectura que te da Veyra y mira en qué coincides.",
          ],
        },
      ],
      prompts: ["¿Qué carta te ha sorprendido más en su posición?", "¿Qué frase conecta tus tres cartas?"],
    },
  },
  {
    id: "the-major-arcana-journey",
    cards: ["the-fool", "the-magician", "strength", "the-hermit", "death", "the-tower", "the-star", "the-world"],
    en: {
      title: "The Major Arcana as a journey",
      summary: "Twenty-two cards read as one story, from The Fool to The World.",
      sections: [
        {
          heading: "One story, three stages",
          paragraphs: [
            "The Major Arcana are numbered 0 to 21. Many people read them as a path: The Fool sets out, and The World closes a cycle.",
            "It is one way to read them, not the only one. Think of it as a map you can use or put down.",
          ],
        },
        {
          heading: "0 to 7: building a self",
          paragraphs: [
            "The Fool starts with openness. Then come The Magician, The High Priestess, The Empress, The Emperor, The Hierophant, The Lovers and The Chariot.",
            "Their themes are skill, intuition, care, structure, tradition, choice and drive: how we learn to act in the world.",
          ],
        },
        {
          heading: "8 to 14: turning inward",
          paragraphs: [
            "Strength, The Hermit, Wheel of Fortune, Justice, The Hanged Man, Death and Temperance are quieter.",
            "Their themes are patience, solitude, change you don't control, honesty, a new point of view, endings and balance.",
          ],
        },
        {
          heading: "15 to 21: letting go and integrating",
          paragraphs: [
            "The Devil, The Tower, The Star, The Moon, The Sun, Judgement and The World begin with what binds us and what falls apart. They move on to hope, doubt, clarity, a reckoning and completion.",
            "The Tower and Death can look alarming. In this story they are about what no longer holds, not about disaster.",
          ],
        },
        {
          heading: "How to use the map",
          paragraphs: [
            "When a card appears, you can ask where it sits in the story and what that stage might be asking of you now.",
            "You don't live in one stage at a time. Most of us are in a few at once.",
          ],
        },
      ],
      prompts: [
        "Which stage feels closest to where you are now?",
        "Which card in the story is hardest for you to look at, and why?",
      ],
    },
    es: {
      title: "Los Arcanos Mayores como un viaje",
      summary: "Veintidós cartas leídas como una sola historia, de El Loco a El Mundo.",
      sections: [
        {
          heading: "Una historia, tres etapas",
          paragraphs: [
            "Los Arcanos Mayores están numerados del 0 al 21. Mucha gente los lee como un camino: El Loco se pone en marcha y El Mundo cierra un ciclo.",
            "Es una forma de leerlos, no la única. Piénsalo como un mapa que puedes usar o dejar a un lado.",
          ],
        },
        {
          heading: "Del 0 al 7: construir quién eres",
          paragraphs: [
            "El Loco empieza con apertura. Después llegan El Mago, La Sacerdotisa, La Emperatriz, El Emperador, El Hierofante, Los Enamorados y El Carro.",
            "Sus temas son la habilidad, la intuición, el cuidado, la estructura, la tradición, la elección y el impulso: cómo aprendemos a actuar en el mundo.",
          ],
        },
        {
          heading: "Del 8 al 14: mirar hacia dentro",
          paragraphs: [
            "La Fuerza, El Ermitaño, La Rueda de la Fortuna, La Justicia, El Colgado, La Muerte y La Templanza son más silenciosos.",
            "Sus temas son la paciencia, la soledad, el cambio que no controlas, la honestidad, un punto de vista nuevo, los finales y el equilibrio.",
          ],
        },
        {
          heading: "Del 15 al 21: soltar e integrar",
          paragraphs: [
            "El Diablo, La Torre, La Estrella, La Luna, El Sol, El Juicio y El Mundo empiezan con lo que nos ata y lo que se derrumba. Siguen con la esperanza, la duda, la claridad, un repaso y la plenitud.",
            "La Torre y La Muerte pueden asustar. En esta historia hablan de lo que ya no se sostiene, no de un desastre.",
          ],
        },
        {
          heading: "Cómo usar el mapa",
          paragraphs: [
            "Cuando aparece una carta, puedes preguntarte en qué parte de la historia está y qué te estaría pidiendo esa etapa ahora.",
            "No vives en una sola etapa a la vez. La mayoría estamos en varias a la vez.",
          ],
        },
      ],
      prompts: [
        "¿Qué etapa sientes más cerca de donde estás ahora?",
        "¿Qué carta de la historia te cuesta más mirar y por qué?",
      ],
    },
  },
  ...MAJOR_ARCANA_LESSONS,
  ...MINOR_ARCANA_LESSONS,
  ...PRACTICE_LESSONS,
];

/** Every lesson of the course, in the order a reader should take it (phase by phase). */
export const LESSONS: Lesson[] = PHASES.flatMap((phase) =>
  phase.lessons.map((id) => {
    const lesson = ALL_LESSONS.find((candidate) => candidate.id === id);
    if (!lesson) throw new Error(`Phase "${phase.id}" lists an unknown lesson "${id}"`);
    return lesson;
  })
);

export function getLesson(id: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id);
}

/** The phase a lesson belongs to. */
export function phaseOf(lesson: Lesson): Phase {
  const phase = PHASES.find((candidate) => candidate.lessons.includes(lesson.id));
  if (!phase) throw new Error(`Lesson "${lesson.id}" is in no phase`);
  return phase;
}

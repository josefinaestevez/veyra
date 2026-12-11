/** Phase 2 of the course: the three stages of the Major Arcana. Written by hand, in the voice of docs/voice.md. */

import type { Lesson } from "./lessons";

export const MAJOR_ARCANA_LESSONS: Lesson[] = [
  {
    id: "major-arcana-building-a-self",
    cards: [
      "the-fool",
      "the-magician",
      "the-high-priestess",
      "the-empress",
      "the-emperor",
      "the-hierophant",
      "the-lovers",
      "the-chariot",
    ],
    en: {
      title: "0 to 7: building a self",
      summary: "From The Fool to The Chariot: learning to act in the world.",
      sections: [
        {
          heading: "The road starts with The Fool",
          paragraphs: [
            "The first eight cards are about becoming someone who can act in the world. Each card adds something: a skill, a way of knowing, a way of caring, a way of ordering things.",
            "It starts with The Fool (0): a traveller at the edge of a cliff, with a small bag and a dog at their heels. Openness, before you know how things will go. Every card after it is something The Fool learns on the way.",
          ],
        },
        {
          heading: "The Magician and The High Priestess: doing and knowing",
          paragraphs: [
            "The Magician (1) has the tools of all four suits on a table and one hand raised. It's about using what you have, on purpose.",
            "The High Priestess (2) sits still between two pillars, with a scroll half hidden. She knows without explaining. Together, they ask when to act, and when to wait and listen.",
          ],
        },
        {
          heading: "The Empress and The Emperor: care and structure",
          paragraphs: [
            "The Empress (3) sits among wheat and trees: growth, comfort, creativity, things that need time and tending.",
            "The Emperor (4) sits on a stone throne: rules, limits and protection. Neither is better. Care without structure can spill over, and structure without care can turn hard.",
          ],
        },
        {
          heading: "The Hierophant, The Lovers and The Chariot: learning, choosing, moving",
          paragraphs: [
            "The Hierophant (5) stands for what you were taught: traditions, teachers, shared beliefs. It can be a support, or something to question.",
            "The Lovers (6) is a choice that comes from your own values, not only from what you were taught. The Chariot (7) then moves forward, keeping two different forces on course.",
          ],
        },
        {
          heading: "Reading this stage",
          paragraphs: [
            "When these cards come up, they often touch on how you are shaping yourself: what you're learning, who you follow, what you choose.",
            "A useful question to bring to them: am I acting from what I was given, or from what I chose?",
          ],
        },
      ],
      prompts: [
        "Which card from 0 to 7 feels closest to where you are now?",
        "What were you taught that you're ready to question, or to keep on purpose?",
      ],
    },
    es: {
      title: "Del 0 al 7: construir quién eres",
      summary: "De El Loco a El Carro: aprender a actuar en el mundo.",
      sections: [
        {
          heading: "El camino empieza con El Loco",
          paragraphs: [
            "Las ocho primeras cartas hablan de convertirse en alguien capaz de actuar en el mundo. Cada carta añade algo: una habilidad, una forma de saber, una forma de cuidar, una forma de ordenar las cosas.",
            "Todo empieza con El Loco (0): una persona viajera al borde de un precipicio, con un pequeño hatillo y un perro a sus pies. Apertura, antes de saber cómo saldrán las cosas. Cada carta que viene después es algo que El Loco aprende por el camino.",
          ],
        },
        {
          heading: "El Mago y La Sacerdotisa: hacer y saber",
          paragraphs: [
            "El Mago (1) tiene sobre la mesa las herramientas de los cuatro palos y una mano en alto. Habla de usar lo que tienes, con intención.",
            "La Sacerdotisa (2) está sentada, inmóvil, entre dos columnas, con un pergamino medio oculto. Sabe sin necesidad de explicar. Juntas, estas cartas preguntan cuándo actuar y cuándo esperar y escuchar.",
          ],
        },
        {
          heading: "La Emperatriz y El Emperador: cuidado y estructura",
          paragraphs: [
            "La Emperatriz (3) está sentada entre trigo y árboles: crecimiento, bienestar, creatividad, lo que necesita tiempo y cuidados.",
            "El Emperador (4) se sienta en un trono de piedra: normas, límites y protección. Ninguno es mejor que el otro. El cuidado sin estructura puede desbordarse, y la estructura sin cuidado puede volverse dura.",
          ],
        },
        {
          heading: "El Hierofante, Los Enamorados y El Carro: aprender, elegir, avanzar",
          paragraphs: [
            "El Hierofante (5) representa lo que te enseñaron: tradiciones, personas que te guiaron, creencias compartidas. Puede ser un apoyo, o algo que cuestionar.",
            "Los Enamorados (6) es una elección que nace de tus propios valores, no solo de lo que te enseñaron. Después, El Carro (7) avanza y mantiene en su rumbo dos fuerzas distintas.",
          ],
        },
        {
          heading: "Cómo leer esta etapa",
          paragraphs: [
            "Cuando salen estas cartas, suelen hablar de cómo te vas formando: lo que aprendes, a quién sigues, lo que eliges.",
            "Una pregunta útil para acercarte a ellas: ¿actúo desde lo que me dieron o desde lo que elegí?",
          ],
        },
      ],
      prompts: [
        "¿Qué carta del 0 al 7 sientes más cerca de donde estás ahora?",
        "¿Qué te enseñaron que te apetece cuestionar, o conservar a conciencia?",
      ],
    },
  },
  {
    id: "major-arcana-turning-inward",
    cards: ["strength", "the-hermit", "wheel-of-fortune", "justice", "the-hanged-man", "death", "temperance"],
    en: {
      title: "8 to 14: turning inward",
      summary: "From Strength to Temperance: patience, solitude, change and balance.",
      sections: [
        {
          heading: "A quieter stretch",
          paragraphs: [
            "After The Chariot's push forward, the story slows down. Cards 8 to 14 are less about winning and more about understanding.",
            "Many people find these cards the most useful for reflection. They ask what is going on inside, not only outside.",
          ],
        },
        {
          heading: "Strength and The Hermit: gentle power and solitude",
          paragraphs: [
            "Strength (8) shows a figure calmly holding a lion's jaws. The power here is patience and kindness, not force.",
            "The Hermit (9) walks alone with a lantern. Time apart can be a choice: a way to hear yourself think.",
          ],
        },
        {
          heading: "Wheel of Fortune and Justice: what you don't control, and what you do",
          paragraphs: [
            "Wheel of Fortune (10) turns. Circumstances change, up and down, often without asking you.",
            "Justice (11) holds scales and a sword: honesty, fairness and the results of choices. Side by side, they ask which part of a situation is chance, and which part is yours.",
          ],
        },
        {
          heading: "The Hanged Man, Death and Temperance: pause, ending and balance",
          paragraphs: [
            "The Hanged Man (12) hangs upside down, calm. Stopping can change the way you see. Death (13) is an ending that makes room for something new. In tarot it is about change, not about dying, and in a reading it isn't a warning.",
            "Temperance (14) pours water from one cup to another: mixing, adjusting, finding a middle way after a big change.",
          ],
        },
        {
          heading: "Reading this stage",
          paragraphs: [
            "When these cards come up, they often ask for patience: with yourself, with a change, with a question that isn't ready to be answered yet.",
            "A useful question to bring to them: what would happen if I stopped pushing for a moment?",
          ],
        },
      ],
      prompts: [
        "Which change in your life right now isn't in your hands, and which part of it is?",
        "What could you let end, to make room for something else?",
      ],
    },
    es: {
      title: "Del 8 al 14: mirar hacia dentro",
      summary: "De La Fuerza a La Templanza: paciencia, soledad, cambio y equilibrio.",
      sections: [
        {
          heading: "Un tramo más tranquilo",
          paragraphs: [
            "Después del impulso de El Carro, la historia se calma. Las cartas del 8 al 14 hablan menos de ganar y más de comprender.",
            "A mucha gente le parecen las cartas más útiles para reflexionar. Preguntan qué está pasando por dentro, no solo por fuera.",
          ],
        },
        {
          heading: "La Fuerza y El Ermitaño: un poder suave y la soledad",
          paragraphs: [
            "La Fuerza (8) muestra a una figura que sujeta con calma las fauces de un león. Aquí el poder es paciencia y amabilidad, no fuerza bruta.",
            "El Ermitaño (9) camina a solas con un farol. Apartarse un tiempo puede ser una elección: una forma de oír lo que piensas.",
          ],
        },
        {
          heading: "La Rueda de la Fortuna y La Justicia: lo que no controlas y lo que sí",
          paragraphs: [
            "La Rueda de la Fortuna (10) gira. Las circunstancias cambian, suben y bajan, a menudo sin preguntarte.",
            "La Justicia (11) sostiene una balanza y una espada: honestidad, equidad y las consecuencias de las decisiones. Juntas, preguntan qué parte de una situación es azar y qué parte depende de ti.",
          ],
        },
        {
          heading: "El Colgado, La Muerte y La Templanza: pausa, final y equilibrio",
          paragraphs: [
            "El Colgado (12) cuelga boca abajo, en calma. Detenerse puede cambiar tu forma de ver. La Muerte (13) es un final que deja sitio a algo nuevo. En el tarot habla de cambio, no de morir, y en una lectura no es una advertencia.",
            "La Templanza (14) vierte agua de una copa a otra: mezclar, ajustar, encontrar un punto medio después de un gran cambio.",
          ],
        },
        {
          heading: "Cómo leer esta etapa",
          paragraphs: [
            "Cuando salen estas cartas, suelen pedir paciencia: contigo, con un cambio, con una pregunta que todavía no está lista para responderse.",
            "Una pregunta útil para acercarte a ellas: ¿qué pasaría si dejara de empujar un momento?",
          ],
        },
      ],
      prompts: [
        "¿Qué cambio de tu vida ahora mismo no está en tus manos, y qué parte sí lo está?",
        "¿Qué podrías dejar terminar para hacer sitio a otra cosa?",
      ],
    },
  },
  {
    id: "major-arcana-letting-go",
    cards: ["the-devil", "the-tower", "the-star", "the-moon", "the-sun", "judgement", "the-world"],
    en: {
      title: "15 to 21: letting go and integrating",
      summary: "From The Devil to The World: what binds, what falls, and what comes after.",
      sections: [
        {
          heading: "The last stretch",
          paragraphs: [
            "The last seven cards hold some of the most striking images in the deck. They move from what binds us and what falls apart, to hope, clarity and completion.",
            "They can look dramatic. Read them as a story about change, not as warnings.",
          ],
        },
        {
          heading: "The Devil and The Tower: what binds and what breaks",
          paragraphs: [
            "The Devil (15) shows two figures in chains, though the chains are loose. Habits, attachments and patterns can hold us more than we notice, and they can be undone.",
            "The Tower (16) is struck by lightning. Something that no longer holds comes down, often suddenly. It can hurt, and it can also be a relief.",
          ],
        },
        {
          heading: "The Star and The Moon: hope and uncertainty",
          paragraphs: [
            "The Star (17) kneels by water under a clear night sky, pouring. After The Tower, there is quiet hope and time to heal.",
            "The Moon (18) lights a path between two towers, where a dog and a wolf howl. Things are unclear, and fears and dreams can look alike. It asks you to go slowly and check what is real.",
          ],
        },
        {
          heading: "The Sun, Judgement and The World: clarity, reckoning and completion",
          paragraphs: [
            "The Sun (19) is a child on a horse under a bright sun: joy, warmth and seeing clearly. Judgement (20) shows figures rising at the sound of a trumpet: looking back honestly, and answering a call.",
            "The World (21) dances inside a wreath. A cycle is complete. And then, like the deck, the story begins again with The Fool.",
          ],
        },
        {
          heading: "Reading this stage",
          paragraphs: [
            "When these cards come up, they often touch on big shifts: something ending, something clearing, something coming together.",
            "A useful question to bring to them: what is ready to be let go, and what is ready to be brought together?",
          ],
        },
      ],
      prompts: [
        "Is there a habit or pattern, like The Devil's loose chains, that you could step out of?",
        "What cycle in your life feels close to complete?",
      ],
    },
    es: {
      title: "Del 15 al 21: soltar e integrar",
      summary: "De El Diablo a El Mundo: lo que ata, lo que cae y lo que viene después.",
      sections: [
        {
          heading: "El último tramo",
          paragraphs: [
            "Las siete últimas cartas tienen algunas de las imágenes más llamativas de la baraja. Van de lo que nos ata y lo que se derrumba a la esperanza, la claridad y la plenitud.",
            "Pueden parecer dramáticas. Léelas como una historia sobre el cambio, no como advertencias.",
          ],
        },
        {
          heading: "El Diablo y La Torre: lo que ata y lo que se rompe",
          paragraphs: [
            "El Diablo (15) muestra a dos figuras encadenadas, aunque las cadenas están flojas. Los hábitos, los apegos y los patrones pueden atarnos más de lo que notamos, y se pueden deshacer.",
            "A La Torre (16) la alcanza un rayo. Algo que ya no se sostiene se viene abajo, a menudo de golpe. Puede doler, y también puede ser un alivio.",
          ],
        },
        {
          heading: "La Estrella y La Luna: esperanza e incertidumbre",
          paragraphs: [
            "La Estrella (17) se arrodilla junto al agua, bajo un cielo nocturno despejado, y vierte dos jarras. Después de La Torre, llega una esperanza tranquila y tiempo para sanar.",
            "La Luna (18) ilumina un camino entre dos torres, donde aúllan un perro y un lobo. Las cosas no están claras, y los miedos y los sueños pueden parecerse. Te pide ir despacio y comprobar qué es real.",
          ],
        },
        {
          heading: "El Sol, El Juicio y El Mundo: claridad, balance y plenitud",
          paragraphs: [
            "El Sol (19) es un niño a caballo bajo un sol radiante: alegría, calidez y ver con claridad. El Juicio (20) muestra figuras que se levantan al sonido de una trompeta: mirar atrás con honestidad y responder a una llamada.",
            "El Mundo (21) baila dentro de una corona de laurel. Un ciclo se completa. Y después, como la baraja, la historia vuelve a empezar con El Loco.",
          ],
        },
        {
          heading: "Cómo leer esta etapa",
          paragraphs: [
            "Cuando salen estas cartas, suelen hablar de grandes cambios: algo que termina, algo que se aclara, algo que se une.",
            "Una pregunta útil para acercarte a ellas: ¿qué está listo para soltarse y qué está listo para integrarse?",
          ],
        },
      ],
      prompts: [
        "¿Hay algún hábito o patrón, como las cadenas flojas de El Diablo, del que podrías salir?",
        "¿Qué ciclo de tu vida sientes cerca de completarse?",
      ],
    },
  },
];

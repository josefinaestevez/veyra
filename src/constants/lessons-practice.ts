/** Phase 4 of the course: your own practice. Written by hand, in the voice of docs/voice.md. */

import type { Lesson } from "./lessons";

export const PRACTICE_LESSONS: Lesson[] = [
  {
    id: "choosing-a-reading",
    cards: [],
    tryReading: true,
    en: {
      title: "Choosing a reading",
      summary: "Four kinds of reading, and how to pick the one that fits the moment.",
      sections: [
        {
          heading: "Four kinds of reading",
          paragraphs: [
            "Lucero offers four readings. They differ in how many cards you draw and which cards can come up. None is better than the others: each one fits a different moment.",
          ],
        },
        {
          heading: "Daily card: one card for today",
          paragraphs: [
            "One card from the whole deck, with no question. It's a small check-in: a theme to notice during the day, not a forecast of it.",
            "It works well as a habit. Over a few weeks, you start to see which cards and suits keep coming back.",
          ],
        },
        {
          heading: "Reflection and big picture: three cards",
          paragraphs: [
            "Both use three cards in the same positions: past, present and future. A reflection draws from all 78 cards, so it can touch on everyday things: work, feelings, thoughts and money.",
            "The big picture draws only from the 22 Major Arcana. Every card is one of the big themes, so it suits a turning point or a new chapter more than a busy week.",
          ],
        },
        {
          heading: "Deeper reading: seven cards",
          paragraphs: [
            "The deeper reading lays out seven cards in a horseshoe. It looks at a question from many sides: what shaped it, what is hidden, what stands in the way, who else is involved, and what might help.",
            "It takes longer to read. Save it for a question you want to spend time with, not one you need answered quickly.",
          ],
        },
        {
          heading: "If you're not sure",
          paragraphs: [
            "Start with a reflection. If the question feels big, try the big picture. If it has many sides, try a deeper reading. For a quiet start to the day, draw a daily card.",
          ],
        },
      ],
      prompts: [
        "What kind of moment are you in right now: a busy week, a turning point, or a question with many sides?",
        "Which reading haven't you tried yet?",
      ],
    },
    es: {
      title: "Elegir una lectura",
      summary: "Cuatro tipos de lectura y cómo elegir la que encaja con el momento.",
      sections: [
        {
          heading: "Cuatro tipos de lectura",
          paragraphs: [
            "Lucero ofrece cuatro lecturas. Cambian en cuántas cartas sacas y qué cartas pueden salir. Ninguna es mejor que las demás: cada una encaja con un momento distinto.",
          ],
        },
        {
          heading: "Carta del día: una carta para hoy",
          paragraphs: [
            "Una carta de toda la baraja, sin pregunta. Es un pequeño momento para ti: un tema en el que fijarte durante el día, no una previsión de cómo será.",
            "Funciona bien como hábito. Al cabo de unas semanas, empiezas a ver qué cartas y qué palos vuelven una y otra vez.",
          ],
        },
        {
          heading: "Reflexión y visión de conjunto: tres cartas",
          paragraphs: [
            "Las dos usan tres cartas en las mismas posiciones: pasado, presente y futuro. La reflexión saca cartas de las 78, así que puede tocar temas cotidianos: el trabajo, las emociones, los pensamientos y el dinero.",
            "La visión de conjunto solo saca cartas de los 22 Arcanos Mayores. Cada carta es uno de los grandes temas, así que encaja mejor con un punto de inflexión o una etapa nueva que con una semana ajetreada.",
          ],
        },
        {
          heading: "Lectura profunda: siete cartas",
          paragraphs: [
            "La lectura profunda coloca siete cartas en forma de herradura. Mira una pregunta desde muchos lados: qué le dio forma, qué está oculto, qué se interpone, quién más está implicado y qué podría ayudar.",
            "Lleva más tiempo leerla. Guárdala para una pregunta a la que quieras dedicar tiempo, no para una que necesites resolver deprisa.",
          ],
        },
        {
          heading: "Si no lo tienes claro",
          paragraphs: [
            "Empieza con una reflexión. Si la pregunta te parece grande, prueba la visión de conjunto. Si tiene muchas caras, prueba una lectura profunda. Para empezar el día con calma, saca una carta del día.",
          ],
        },
      ],
      prompts: [
        "¿En qué tipo de momento estás ahora: una semana ajetreada, un punto de inflexión o una pregunta con muchas caras?",
        "¿Qué lectura no has probado todavía?",
      ],
    },
  },
  {
    id: "asking-a-good-question",
    cards: [],
    tryReading: "reflection",
    en: {
      title: "Asking a good question",
      summary: "Open questions about you, and when to ask nothing at all.",
      sections: [
        {
          heading: "A question shapes the reading",
          paragraphs: [
            "The question is optional. When you add one, it gives the cards something to answer to. A clear question usually makes a clearer reading.",
          ],
        },
        {
          heading: "Open, not yes or no",
          paragraphs: [
            "Tarot doesn't answer yes or no, and it doesn't predict. A question like “Will I get the job?” asks for a verdict the cards can't give.",
            "Open questions work better: “What can I learn from this job search?” or “What do I need to keep in mind as I decide?”",
          ],
        },
        {
          heading: "About you, not about someone else",
          paragraphs: [
            "A reading can't tell you what another person thinks or will do. It can help you look at your side: what you feel, what you want, what you could do.",
            "Instead of “Do they still care about me?”, try “What do I need from this relationship?”",
          ],
        },
        {
          heading: "Small and honest",
          paragraphs: [
            "A good question is often smaller than it first seems. “What should I do with my life?” is hard to read. “What is one step I could take this month?” is easier.",
            "Be honest about what you're really asking. The question you avoid writing is sometimes the one that matters.",
          ],
        },
        {
          heading: "When to ask nothing",
          paragraphs: [
            "An open reading, with no question, is also a good choice. It lets the cards bring up what's on your mind, even if you hadn't named it yet.",
          ],
        },
      ],
      prompts: [
        "What question is on your mind this week? How could you turn it into an open one?",
        "Is there a question you've been avoiding?",
      ],
    },
    es: {
      title: "Hacer una buena pregunta",
      summary: "Preguntas abiertas sobre ti, y cuándo no preguntar nada.",
      sections: [
        {
          heading: "La pregunta da forma a la lectura",
          paragraphs: [
            "La pregunta es opcional. Cuando añades una, das a las cartas algo a lo que responder. Una pregunta clara suele dar una lectura más clara.",
          ],
        },
        {
          heading: "Abierta, no de sí o no",
          paragraphs: [
            "El tarot no responde sí o no, y no predice. Una pregunta como «¿Me darán el trabajo?» pide un veredicto que las cartas no pueden dar.",
            "Las preguntas abiertas funcionan mejor: «¿Qué puedo aprender de esta búsqueda de trabajo?» o «¿Qué necesito tener en cuenta para decidir?»",
          ],
        },
        {
          heading: "Sobre ti, no sobre otra persona",
          paragraphs: [
            "Una lectura no puede decirte qué piensa otra persona ni qué va a hacer. Puede ayudarte a mirar tu parte: lo que sientes, lo que quieres, lo que podrías hacer.",
            "En lugar de «¿Todavía le importo?», prueba con «¿Qué necesito de esta relación?»",
          ],
        },
        {
          heading: "Pequeña y sincera",
          paragraphs: [
            "Una buena pregunta suele ser más pequeña de lo que parece al principio. «¿Qué hago con mi vida?» es difícil de leer. «¿Qué paso podría dar este mes?» es más fácil.",
            "Mira con honestidad qué preguntas de verdad. La pregunta que evitas escribir es a veces la que importa.",
          ],
        },
        {
          heading: "Cuándo no preguntar nada",
          paragraphs: [
            "Una lectura abierta, sin pregunta, también es una buena opción. Deja que las cartas saquen lo que te ronda la cabeza, aunque todavía no le hayas puesto nombre.",
          ],
        },
      ],
      prompts: [
        "¿Qué pregunta te ronda esta semana? ¿Cómo podrías convertirla en una pregunta abierta?",
        "¿Hay alguna pregunta que hayas estado evitando?",
      ],
    },
  },
  {
    id: "reading-for-patterns",
    cards: [],
    tryReading: "deeper",
    en: {
      title: "Reading for patterns",
      summary: "What the mix of cards says before you read any single one.",
      sections: [
        {
          heading: "Look at the whole spread first",
          paragraphs: [
            "Before reading card by card, look at all of them together. The mix often says something on its own.",
            "Lucero counts this for you too: how many Major Arcana came up, and which suits. The interpretation of your reading takes it into account.",
          ],
        },
        {
          heading: "Major or Minor",
          paragraphs: [
            "Many Major Arcana in a spread can point to big themes: a stage of life, more than a passing week. Mostly Minor Arcana can point to everyday matters you can act on directly.",
            "Neither is good or bad. It's a hint about the scale of what you're looking at.",
          ],
        },
        {
          heading: "One suit, or a missing one",
          paragraphs: [
            "When one suit dominates, that part of life may be at the centre: Wands for energy and projects, Cups for feelings, Swords for thoughts, Pentacles for work, body and money.",
            "A missing suit can be worth a question too. A spread about work with no Pentacles might ask what the question is really about.",
          ],
        },
        {
          heading: "Numbers and court cards",
          paragraphs: [
            "Repeated numbers echo each other. Two Aces can point to more than one beginning, and two Fives to friction in more than one place.",
            "Several court cards can mean that other people, or different sides of you, are part of the story.",
          ],
        },
        {
          heading: "Cards that keep coming back",
          paragraphs: [
            "If the same card appears again and again over a few weeks, notice it. It doesn't mean fate. It can mean a theme you keep returning to.",
          ],
        },
      ],
      prompts: [
        "In your last reading, which suit or kind of card came up most?",
        "Is there a card that keeps showing up for you lately?",
      ],
    },
    es: {
      title: "Leer los patrones",
      summary: "Lo que dice la mezcla de cartas antes de leer cada una.",
      sections: [
        {
          heading: "Mira primero la tirada entera",
          paragraphs: [
            "Antes de leer carta por carta, míralas todas juntas. La mezcla a menudo dice algo por sí sola.",
            "Lucero también lo cuenta por ti: cuántos Arcanos Mayores han salido y de qué palos. La interpretación de tu lectura lo tiene en cuenta.",
          ],
        },
        {
          heading: "Mayores o Menores",
          paragraphs: [
            "Muchos Arcanos Mayores en una tirada pueden apuntar a grandes temas: una etapa de la vida, más que una semana cualquiera. Si casi todos son Arcanos Menores, pueden apuntar a asuntos cotidianos en los que puedes actuar directamente.",
            "Ninguna de las dos cosas es buena o mala. Es una pista sobre la escala de lo que estás mirando.",
          ],
        },
        {
          heading: "Un palo que domina, o uno que falta",
          paragraphs: [
            "Cuando domina un palo, esa parte de la vida puede estar en el centro: Bastos para la energía y los proyectos, Copas para las emociones, Espadas para los pensamientos, Oros para el trabajo, el cuerpo y el dinero.",
            "Un palo que falta también puede merecer una pregunta. Una tirada sobre el trabajo sin ningún Oro puede preguntarte de qué va de verdad la pregunta.",
          ],
        },
        {
          heading: "Números y figuras",
          paragraphs: [
            "Los números repetidos se hacen eco. Dos Ases pueden apuntar a más de un comienzo, y dos Cincos a roces en más de un sitio.",
            "Varias figuras de la corte pueden indicar que otras personas, o distintas facetas tuyas, forman parte de la historia.",
          ],
        },
        {
          heading: "Cartas que vuelven",
          paragraphs: [
            "Si la misma carta aparece una y otra vez durante unas semanas, fíjate. No significa que sea el destino. Puede ser un tema al que sigues volviendo.",
          ],
        },
      ],
      prompts: [
        "En tu última lectura, ¿qué palo o tipo de carta salió más?",
        "¿Hay alguna carta que te salga mucho últimamente?",
      ],
    },
  },
  {
    id: "reading-the-horseshoe",
    cards: [],
    tryReading: "deeper",
    en: {
      title: "The Horseshoe, position by position",
      summary: "How to read the seven cards of a deeper reading without getting lost.",
      sections: [
        {
          heading: "Seven cards in a curve",
          paragraphs: [
            "The deeper reading lays out seven cards in a horseshoe, read from left to right along the curve. Each position asks a different question about the same situation.",
          ],
        },
        {
          heading: "Where you've been and where you are",
          paragraphs: [
            "Past: what shaped the situation. Present: what is in play now.",
            "Hidden influences: something below the surface, that you may not have noticed or said out loud.",
          ],
        },
        {
          heading: "What's in the way, and who's around",
          paragraphs: [
            "Obstacles: what makes this harder. It can be outside you, or a habit of your own.",
            "Others around you: the people and the setting that are part of it, and how they might see it.",
          ],
        },
        {
          heading: "What might help",
          paragraphs: [
            "Advice: one way of approaching the situation. Take it as a suggestion, not an order.",
            "Possible direction: where things may go if they continue as they are. It isn't fixed. If you don't like it, the other cards may show what you could change.",
          ],
        },
        {
          heading: "How not to get lost",
          paragraphs: [
            "Read each card on its own first, in one sentence. Then look for the thread: which cards seem to talk to each other?",
            "Hidden influences and Advice often hold the most useful part. Give them a little more time.",
          ],
        },
      ],
      prompts: [
        "Which position would be hardest for you to look at in your own situation?",
        "If you drew the Horseshoe now, what question would you bring to it?",
      ],
    },
    es: {
      title: "La herradura, posición por posición",
      summary: "Cómo leer las siete cartas de una lectura profunda sin perderte.",
      sections: [
        {
          heading: "Siete cartas en curva",
          paragraphs: [
            "La lectura profunda coloca siete cartas en forma de herradura, que se leen de izquierda a derecha siguiendo la curva. Cada posición hace una pregunta distinta sobre la misma situación.",
          ],
        },
        {
          heading: "De dónde vienes y dónde estás",
          paragraphs: [
            "Pasado: lo que dio forma a la situación. Presente: lo que está en juego ahora.",
            "Lo oculto: algo bajo la superficie, que quizá no has notado o no has dicho en voz alta.",
          ],
        },
        {
          heading: "Lo que se interpone y quién hay alrededor",
          paragraphs: [
            "Obstáculos: lo que lo hace más difícil. Puede estar fuera de ti, o ser un hábito tuyo.",
            "Tu entorno: las personas y el contexto que forman parte de la situación, y cómo podrían verla.",
          ],
        },
        {
          heading: "Lo que podría ayudar",
          paragraphs: [
            "Consejo: una forma de abordar la situación. Tómalo como una sugerencia, no como una orden.",
            "Dirección posible: hacia dónde pueden ir las cosas si siguen como están. No es algo fijo. Si no te gusta, las otras cartas pueden mostrarte qué podrías cambiar.",
          ],
        },
        {
          heading: "Cómo no perderte",
          paragraphs: [
            "Lee primero cada carta por separado, en una frase. Después busca el hilo: ¿qué cartas parecen hablar entre sí?",
            "Lo oculto y el Consejo suelen tener la parte más útil. Dedícales un poco más de tiempo.",
          ],
        },
      ],
      prompts: [
        "¿Qué posición te costaría más mirar en tu propia situación?",
        "Si sacaras la herradura ahora, ¿qué pregunta le harías?",
      ],
    },
  },
  {
    id: "hard-cards-and-practice",
    cards: ["death", "the-tower", "the-devil", "ten-of-swords"],
    tryReading: "daily",
    en: {
      title: "Hard cards and a lasting practice",
      summary: "Staying with the cards you don't like, and making tarot a habit.",
      sections: [
        {
          heading: "When a card feels hard",
          paragraphs: [
            "Some cards are hard to look at: Death, The Tower, The Devil, the Ten of Swords. When one comes up, it's normal to feel a jolt.",
            "None of them predicts something bad. They point to change, endings, habits or worries: things worth an honest look.",
          ],
        },
        {
          heading: "Stay with it",
          paragraphs: [
            "Notice your first reaction, and name it. Then ask what the card might be pointing to in your life, not what it might do to you.",
            "Some questions to try: what is ending, or what could I let end? What am I holding on to? Which thought is making this look worse than it is?",
          ],
        },
        {
          heading: "A small daily practice",
          paragraphs: [
            "A daily card is an easy habit. Draw one in the morning, notice it during the day, and look back at it in the evening.",
            "It takes a minute. The point isn't to be right about the day, but to pay a little more attention to it.",
          ],
        },
        {
          heading: "Your journal as a mirror",
          paragraphs: [
            "Save the readings that matter to you. After a few weeks, read them again. Which cards repeat? Which questions keep coming back? What has changed?",
            "Rereading is often where tarot helps most: you see your own patterns more clearly than in any single reading.",
          ],
        },
        {
          heading: "The end of the course, and the start of your practice",
          paragraphs: [
            "This is the last lesson of the course. From here, the cards are yours to use in whatever way helps you think. Take what resonates. Leave the rest.",
          ],
        },
      ],
      prompts: [
        "Which card would you least like to draw, and what might it ask of you?",
        "When could you find one minute a day for a card?",
      ],
    },
    es: {
      title: "Cartas difíciles y una práctica que dure",
      summary: "Quedarte con las cartas que no te gustan y convertir el tarot en un hábito.",
      sections: [
        {
          heading: "Cuando una carta se hace difícil",
          paragraphs: [
            "Algunas cartas cuesta mirarlas: La Muerte, La Torre, El Diablo, el Diez de Espadas. Cuando sale una, es normal sentir un sobresalto.",
            "Ninguna predice algo malo. Hablan de cambios, finales, hábitos o preocupaciones: cosas que merecen una mirada honesta.",
          ],
        },
        {
          heading: "Quédate con ella",
          paragraphs: [
            "Fíjate en tu primera reacción y ponle nombre. Después pregúntate a qué podría apuntar la carta en tu vida, no qué podría hacerte.",
            "Algunas preguntas que puedes probar: ¿qué está terminando, o qué podría dejar terminar? ¿A qué me estoy aferrando? ¿Qué pensamiento hace que esto parezca peor de lo que es?",
          ],
        },
        {
          heading: "Una pequeña práctica diaria",
          paragraphs: [
            "La carta del día es un hábito fácil. Saca una por la mañana, tenla presente durante el día y vuelve a mirarla por la noche.",
            "Te lleva un minuto. No se trata de acertar cómo será el día, sino de prestarle un poco más de atención.",
          ],
        },
        {
          heading: "Tu diario como espejo",
          paragraphs: [
            "Guarda las lecturas que te importen. Al cabo de unas semanas, vuelve a leerlas. ¿Qué cartas se repiten? ¿Qué preguntas vuelven? ¿Qué ha cambiado?",
            "Releer suele ser donde más ayuda el tarot: ves tus propios patrones con más claridad que en cualquier lectura suelta.",
          ],
        },
        {
          heading: "El final del curso y el comienzo de tu práctica",
          paragraphs: [
            "Esta es la última lección del curso. A partir de aquí, las cartas son tuyas para usarlas como te ayude a pensar. Toma lo que resuene. Deja el resto.",
          ],
        },
      ],
      prompts: [
        "¿Qué carta te gustaría menos sacar y qué podría pedirte?",
        "¿Cuándo podrías encontrar un minuto al día para una carta?",
      ],
    },
  },
];

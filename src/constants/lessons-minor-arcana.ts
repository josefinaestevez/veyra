/** Phase 3 of the course: the Minor Arcana. Written by hand, in the voice of docs/voice.md. */

import type { Lesson } from "./lessons";

export const MINOR_ARCANA_LESSONS: Lesson[] = [
  {
    id: "the-four-suits",
    cards: ["ace-of-wands", "ace-of-cups", "ace-of-swords", "ace-of-pentacles", "five-of-cups", "two-of-pentacles"],
    en: {
      title: "The four suits and their numbers",
      summary: "Four parts of everyday life, and one rhythm from Ace to Ten.",
      sections: [
        {
          heading: "Four suits, four parts of life",
          paragraphs: [
            "The 56 cards of the Minor Arcana come in four suits. Each suit looks at one part of everyday life.",
            "Wands are energy and drive: what you want to start or build. Cups are feelings and relationships. Swords are thoughts, words and decisions. Pentacles are the body, work, money and home.",
            "Each suit is also linked to an element: fire, water, air and earth. You don't need to know anything about the elements. They are just an easy picture of each suit's mood.",
          ],
        },
        {
          heading: "Ten numbers, one rhythm",
          paragraphs: [
            "Each suit has ten numbered cards, from Ace to Ten, and four court cards. The numbers follow the same rhythm in every suit: something begins, grows, meets trouble and comes to an end.",
            "Once you know the rhythm, you can read a card you have never studied. Add the number to the suit and you already have a first idea.",
          ],
        },
        {
          heading: "What each number tends to bring",
          paragraphs: [
            "Ace: a seed, a first chance. Two: a choice or a pair, two things to balance. Three: first growth, often with others. Four: a pause, something steady, maybe too steady.",
            "Five: friction, loss or a challenge. Six: some relief, giving and receiving. Seven: a test, a moment to take stock.",
            "Eight: movement and effort, or feeling stuck. Nine: almost there, often alone with the result. Ten: an ending, the full weight of a cycle, and the start of the next one.",
          ],
        },
        {
          heading: "Put them together",
          paragraphs: [
            "Five of Cups: five is friction or loss, and Cups are feelings. A loss that is felt. In the image, a figure looks at three spilled cups, while two still stand behind them.",
            "Two of Pentacles: two is balance, and Pentacles are daily life and money. Juggling two demands. A question to take from it: what am I trying to keep in the air at once?",
            "This is a starting point. The card's page and your own eye add the rest.",
          ],
        },
      ],
      prompts: [
        "Which suit feels closest to what is on your mind this week?",
        "Pick a number from one to ten. Where in your life are you at that stage?",
      ],
    },
    es: {
      title: "Los cuatro palos y sus números",
      summary: "Cuatro partes de la vida diaria y un mismo ritmo del As al Diez.",
      sections: [
        {
          heading: "Cuatro palos, cuatro partes de la vida",
          paragraphs: [
            "Las 56 cartas de los Arcanos Menores se reparten en cuatro palos. Cada palo mira una parte de la vida diaria.",
            "Los Bastos son la energía y el impulso: lo que quieres empezar o construir. Las Copas son las emociones y los vínculos. Las Espadas son los pensamientos, las palabras y las decisiones. Los Oros son el cuerpo, el trabajo, el dinero y el hogar.",
            "Cada palo se asocia también a un elemento: fuego, agua, aire y tierra. No necesitas saber nada de los elementos. Son solo una imagen fácil del carácter de cada palo.",
          ],
        },
        {
          heading: "Diez números, un mismo ritmo",
          paragraphs: [
            "Cada palo tiene diez cartas numeradas, del As al Diez, y cuatro figuras. Los números siguen el mismo ritmo en todos los palos: algo empieza, crece, encuentra dificultades y llega a su fin.",
            "Cuando conoces el ritmo, puedes leer una carta que nunca has estudiado. Suma el número al palo y ya tienes una primera idea.",
          ],
        },
        {
          heading: "Lo que suele traer cada número",
          paragraphs: [
            "As: una semilla, una primera oportunidad. Dos: una elección o una pareja, dos cosas que equilibrar. Tres: el primer crecimiento, a menudo con otras personas. Cuatro: una pausa, algo estable, quizá demasiado.",
            "Cinco: roce, pérdida o un reto. Seis: algo de alivio, dar y recibir. Siete: una prueba, un momento para hacer balance.",
            "Ocho: movimiento y esfuerzo, o la sensación de no avanzar. Nueve: casi al final, a menudo a solas con el resultado. Diez: un final, todo el peso de un ciclo y el comienzo del siguiente.",
          ],
        },
        {
          heading: "Júntalos",
          paragraphs: [
            "Cinco de Copas: el cinco es roce o pérdida, y las Copas son las emociones. Una pérdida que se siente. En la imagen, una figura mira tres copas derramadas, mientras dos siguen en pie detrás.",
            "Dos de Oros: el dos es equilibrio, y los Oros son la vida diaria y el dinero. Hacer malabares con dos exigencias. Una pregunta que puedes llevarte: ¿qué intento mantener en el aire a la vez?",
            "Es un punto de partida. La página de la carta y tu propia mirada añaden el resto.",
          ],
        },
      ],
      prompts: [
        "¿Qué palo sientes más cerca de lo que te ronda la cabeza esta semana?",
        "Elige un número del uno al diez. ¿En qué parte de tu vida estás en esa etapa?",
      ],
    },
  },
  {
    id: "the-suit-of-wands",
    cards: ["ace-of-wands", "two-of-wands", "five-of-wands", "six-of-wands", "nine-of-wands", "ten-of-wands"],
    en: {
      title: "The suit of Wands",
      summary: "Energy, desire and projects, from the first spark to carrying too much.",
      sections: [
        {
          heading: "Fire: what moves you",
          paragraphs: [
            "Wands are wooden staffs, often with leaves still growing on them. They are linked to fire: energy, desire, creativity and the will to start something.",
            "In a reading, Wands often point to projects, ambitions and what gets you going. They ask what you want, and what you are doing about it.",
          ],
        },
        {
          heading: "Ace to Five: the spark and the first friction",
          paragraphs: [
            "The Ace of Wands is a spark: an idea or an urge you could follow. The Two looks out from a height, planning which way to go. The Three watches ships set out: the first steps are on their way.",
            "The Four celebrates a first foundation, often with others. The Five shows people clashing with their staffs. It can be rivalry, or many energies that haven't found a shared rhythm yet.",
          ],
        },
        {
          heading: "Six to Ten: recognition, effort and weight",
          paragraphs: [
            "The Six rides in with a wreath: a success that others see. The Seven defends a position from higher ground. The Eight is staffs flying through the air: things move fast.",
            "The Nine stands guard, tired but still standing. The Ten carries a bundle of staffs that blocks the view. What started as a spark can become too much to carry alone.",
          ],
        },
        {
          heading: "When Wands come up",
          paragraphs: [
            "Many Wands in a reading can mean a lot of drive, or a lot on your plate. It's worth asking which.",
            "The shadow side of fire is burnout and impatience. A Wands card can be an invitation to start something, and also to notice what you could put down.",
          ],
        },
      ],
      prompts: [
        "What project or wish has the most energy for you right now?",
        "Like the Ten of Wands, are you carrying something you could share or put down?",
      ],
    },
    es: {
      title: "El palo de Bastos",
      summary: "Energía, deseo y proyectos, de la primera chispa a cargar con demasiado.",
      sections: [
        {
          heading: "Fuego: lo que te mueve",
          paragraphs: [
            "Los Bastos son varas de madera, a menudo con hojas que todavía brotan. Se asocian al fuego: la energía, el deseo, la creatividad y las ganas de empezar algo.",
            "En una lectura, los Bastos suelen hablar de proyectos, ambiciones y de lo que te pone en marcha. Te preguntan qué quieres y qué estás haciendo para conseguirlo.",
          ],
        },
        {
          heading: "Del As al Cinco: la chispa y el primer roce",
          paragraphs: [
            "El As de Bastos es una chispa: una idea o un impulso que podrías seguir. El Dos mira desde lo alto y planea hacia dónde ir. El Tres observa cómo zarpan los barcos: los primeros pasos ya están en camino.",
            "El Cuatro celebra unos primeros cimientos, a menudo en compañía. El Cinco muestra a varias personas chocando con sus varas. Puede ser rivalidad, o muchas energías que todavía no han encontrado un ritmo común.",
          ],
        },
        {
          heading: "Del Seis al Diez: reconocimiento, esfuerzo y peso",
          paragraphs: [
            "El Seis llega a caballo con una corona de laurel: un logro que los demás ven. El Siete defiende su posición desde un terreno más alto. El Ocho son varas que vuelan por el aire: las cosas se mueven deprisa.",
            "El Nueve sigue en guardia, con cansancio pero en pie. El Diez carga con un haz de varas que le tapa la vista. Lo que empezó como una chispa puede volverse demasiado para llevarlo a solas.",
          ],
        },
        {
          heading: "Cuando salen Bastos",
          paragraphs: [
            "Muchos Bastos en una lectura pueden hablar de mucho impulso, o de tener demasiadas cosas entre manos. Vale la pena preguntarse cuál de las dos.",
            "La cara oculta del fuego es el agotamiento y la impaciencia. Una carta de Bastos puede invitarte a empezar algo, y también a fijarte en lo que podrías soltar.",
          ],
        },
      ],
      prompts: [
        "¿Qué proyecto o deseo tiene más energía para ti ahora mismo?",
        "Como el Diez de Bastos, ¿cargas con algo que podrías compartir o soltar?",
      ],
    },
  },
  {
    id: "the-suit-of-cups",
    cards: ["ace-of-cups", "two-of-cups", "four-of-cups", "five-of-cups", "eight-of-cups", "ten-of-cups"],
    en: {
      title: "The suit of Cups",
      summary: "Feelings and relationships, from an overflowing cup to a sense of belonging.",
      sections: [
        {
          heading: "Water: what you feel",
          paragraphs: [
            "Cups are linked to water: feelings, relationships, intuition and what you care about.",
            "In a reading, Cups often point to how you feel and who you feel it with. They ask what your heart is doing, not only what your head says.",
          ],
        },
        {
          heading: "Ace to Five: opening, joy and loss",
          paragraphs: [
            "The Ace of Cups overflows: love, tenderness or a new feeling. The Two shows two people raising their cups to each other: a connection. The Three is friends dancing and celebrating together.",
            "The Four sits apart, not looking at a cup that is being offered. The Five looks at three spilled cups, with two still standing behind. The grief is real here, and so is what remains.",
          ],
        },
        {
          heading: "Six to Ten: memory, dreams and contentment",
          paragraphs: [
            "The Six is gentle and a little nostalgic: a gift between children, the past remembered. The Seven sees many cups floating in the clouds, full of options and daydreams.",
            "The Eight walks away from a row of cups, towards something that matters more. The Nine sits content in front of what has been gathered. The Ten shows a family under a rainbow: a sense of belonging.",
          ],
        },
        {
          heading: "When Cups come up",
          paragraphs: [
            "Many Cups in a reading can mean that feelings are at the centre of the question, even if it looks practical.",
            "The shadow side of water is getting lost in feelings, or avoiding them. A Cups card can ask you to name what you feel, without having to act on it.",
          ],
        },
      ],
      prompts: [
        "What feeling has been asking for your attention lately?",
        "Like the Five of Cups, is there something still standing that you haven't looked at yet?",
      ],
    },
    es: {
      title: "El palo de Copas",
      summary: "Emociones y vínculos, de una copa que rebosa a la sensación de pertenecer.",
      sections: [
        {
          heading: "Agua: lo que sientes",
          paragraphs: [
            "Las Copas se asocian al agua: las emociones, los vínculos, la intuición y lo que te importa.",
            "En una lectura, las Copas suelen hablar de cómo te sientes y con quién. Te preguntan qué está haciendo tu corazón, no solo qué dice tu cabeza.",
          ],
        },
        {
          heading: "Del As al Cinco: apertura, alegría y pérdida",
          paragraphs: [
            "El As de Copas rebosa: amor, ternura o una emoción nueva. El Dos muestra a dos personas que alzan sus copas una hacia la otra: un vínculo. El Tres es un grupo de amistades que bailan y celebran juntas.",
            "El Cuatro se sienta aparte, sin mirar la copa que le ofrecen. El Cinco mira tres copas derramadas, mientras dos siguen en pie detrás. Aquí la pena es real, y también lo que queda.",
          ],
        },
        {
          heading: "Del Seis al Diez: recuerdo, sueños y plenitud",
          paragraphs: [
            "El Seis es tierno y un poco nostálgico: un regalo de la infancia, el pasado recordado. El Siete ve muchas copas flotando entre nubes, llenas de opciones y ensoñaciones.",
            "El Ocho se aleja de una hilera de copas, hacia algo que importa más. El Nueve se sienta satisfecho ante lo que ha reunido. El Diez muestra una familia bajo un arcoíris: la sensación de pertenecer.",
          ],
        },
        {
          heading: "Cuando salen Copas",
          paragraphs: [
            "Muchas Copas en una lectura pueden indicar que las emociones están en el centro de la pregunta, aunque parezca práctica.",
            "La cara oculta del agua es perderse en las emociones, o esquivarlas. Una carta de Copas puede pedirte que pongas nombre a lo que sientes, sin tener que hacer nada con ello.",
          ],
        },
      ],
      prompts: [
        "¿Qué emoción te ha estado pidiendo atención últimamente?",
        "Como en el Cinco de Copas, ¿hay algo que sigue en pie y que todavía no has mirado?",
      ],
    },
  },
  {
    id: "the-suit-of-swords",
    cards: ["ace-of-swords", "two-of-swords", "three-of-swords", "six-of-swords", "eight-of-swords", "ten-of-swords"],
    en: {
      title: "The suit of Swords",
      summary: "Thoughts, words and decisions, and how a sharp mind can cut both ways.",
      sections: [
        {
          heading: "Air: what you think",
          paragraphs: [
            "Swords are linked to air: thoughts, words, truth and decisions.",
            "They are often the hardest suit to look at, because many of their images show pain. Read them as pictures of how the mind can help or hurt, not as events that will happen to you.",
          ],
        },
        {
          heading: "Ace to Five: clarity and conflict",
          paragraphs: [
            "The Ace of Swords is a clear thought, a truth you can't unsee. The Two sits blindfolded, holding two crossed swords: a decision put off. The Three is a heart pierced by three swords: words or news that hurt.",
            "The Four lies still: a pause to recover. The Five gathers up swords after a fight that nobody really won.",
          ],
        },
        {
          heading: "Six to Ten: moving on, and the mind's traps",
          paragraphs: [
            "The Six crosses calmer water in a boat: leaving something behind. The Seven slips away with swords that aren't all theirs: a strategy, or not saying everything.",
            "The Eight stands bound among swords, though the way out is open. The Nine sits up at night with worry. The Ten is a dramatic ending, with dawn on the horizon. In this suit, the mind often makes things look worse than they are.",
          ],
        },
        {
          heading: "When Swords come up",
          paragraphs: [
            "Many Swords in a reading can mean a lot of thinking, talking or worrying. It can help to ask which thoughts are facts and which are fears.",
            "The gift of Swords is honesty. A hard Swords card can be an invitation to say something clearly, or to stop telling yourself a story that hurts.",
          ],
        },
      ],
      prompts: [
        "Which thought has been going round in your head this week?",
        "Like the Eight of Swords, is there a way out you haven't tried yet?",
      ],
    },
    es: {
      title: "El palo de Espadas",
      summary: "Pensamientos, palabras y decisiones, y cómo una mente afilada corta en los dos sentidos.",
      sections: [
        {
          heading: "Aire: lo que piensas",
          paragraphs: [
            "Las Espadas se asocian al aire: los pensamientos, las palabras, la verdad y las decisiones.",
            "Suelen ser el palo que más cuesta mirar, porque muchas de sus imágenes muestran dolor. Léelas como retratos de cómo la mente puede ayudar o hacer daño, no como cosas que te van a pasar.",
          ],
        },
        {
          heading: "Del As al Cinco: claridad y conflicto",
          paragraphs: [
            "El As de Espadas es un pensamiento claro, una verdad que ya no puedes dejar de ver. El Dos se sienta con los ojos vendados y dos espadas cruzadas: una decisión aplazada. El Tres es un corazón atravesado por tres espadas: palabras o noticias que duelen.",
            "El Cuatro descansa inmóvil: una pausa para recuperarse. El Cinco recoge espadas después de una pelea que en realidad nadie ha ganado.",
          ],
        },
        {
          heading: "Del Seis al Diez: seguir adelante y las trampas de la mente",
          paragraphs: [
            "El Seis cruza en barca unas aguas más tranquilas: dejar algo atrás. El Siete se escabulle con espadas que no son todas suyas: una estrategia, o no contarlo todo.",
            "El Ocho está atado entre espadas, aunque la salida está abierta. El Nueve pasa la noche en vela, con preocupación. El Diez es un final dramático, con el amanecer en el horizonte. En este palo, la mente a menudo hace que las cosas parezcan peores de lo que son.",
          ],
        },
        {
          heading: "Cuando salen Espadas",
          paragraphs: [
            "Muchas Espadas en una lectura pueden hablar de pensar, hablar o preocuparse mucho. Puede ayudarte preguntarte qué pensamientos son hechos y cuáles son miedos.",
            "El regalo de las Espadas es la honestidad. Una carta difícil de Espadas puede invitarte a decir algo con claridad, o a dejar de contarte una historia que te hace daño.",
          ],
        },
      ],
      prompts: [
        "¿Qué pensamiento te ha estado dando vueltas esta semana?",
        "Como en el Ocho de Espadas, ¿hay una salida que todavía no has probado?",
      ],
    },
  },
  {
    id: "the-suit-of-pentacles",
    cards: [
      "ace-of-pentacles",
      "two-of-pentacles",
      "four-of-pentacles",
      "five-of-pentacles",
      "eight-of-pentacles",
      "ten-of-pentacles",
    ],
    en: {
      title: "The suit of Pentacles",
      summary: "Work, money, body and home: what you build, step by step.",
      sections: [
        {
          heading: "Earth: what you build",
          paragraphs: [
            "Pentacles are coins marked with a five-pointed star. They are linked to earth: the body, work, money, home and the things that take time to grow.",
            "In a reading, Pentacles often point to the practical side of a question. They ask what is real, and what you can do with your own hands.",
          ],
        },
        {
          heading: "Ace to Five: a chance, a balance and holding on",
          paragraphs: [
            "The Ace of Pentacles is a hand offering a coin: a concrete chance. The Two juggles two coins: keeping several demands in the air. The Three shows a craftsperson working with others: skill that grows with help.",
            "The Four holds tight to its coins: safety, or the fear of losing. The Five shows two people out in the snow, passing a lit window: hardship, and help that may be closer than it looks.",
          ],
        },
        {
          heading: "Six to Ten: give and take, patience and legacy",
          paragraphs: [
            "The Six weighs coins and hands them out: giving and receiving. The Seven leans on a tool and looks at a growing plant: patience, and asking whether the effort is paying off.",
            "The Eight works carefully, coin after coin: practice. The Nine stands at ease in a garden: what you have built for yourself. The Ten shows a family across generations: what lasts, and what is passed on.",
          ],
        },
        {
          heading: "When Pentacles come up",
          paragraphs: [
            "Many Pentacles in a reading can mean that money, work, health or home are part of the question. Practical steps may help more than big ideas.",
            "The shadow side of earth is holding on too tight, or working without rest. A Pentacles card can ask what would be enough.",
          ],
        },
      ],
      prompts: ["What are you building slowly right now?", "What would “enough” look like for you this month?"],
    },
    es: {
      title: "El palo de Oros",
      summary: "Trabajo, dinero, cuerpo y hogar: lo que construyes paso a paso.",
      sections: [
        {
          heading: "Tierra: lo que construyes",
          paragraphs: [
            "Los Oros son monedas marcadas con una estrella de cinco puntas. Se asocian a la tierra: el cuerpo, el trabajo, el dinero, el hogar y lo que necesita tiempo para crecer.",
            "En una lectura, los Oros suelen hablar del lado práctico de una pregunta. Te preguntan qué es real y qué puedes hacer con tus propias manos.",
          ],
        },
        {
          heading: "Del As al Cinco: una oportunidad, un equilibrio y aferrarse",
          paragraphs: [
            "El As de Oros es una mano que ofrece una moneda: una oportunidad concreta. El Dos hace malabares con dos monedas: mantener varias exigencias en el aire. El Tres muestra a alguien que trabaja su oficio junto a otras personas: una habilidad que crece con ayuda.",
            "El Cuatro se aferra a sus monedas: seguridad, o miedo a perder. El Cinco muestra a dos personas en la nieve que pasan junto a una ventana iluminada: tiempos difíciles, y una ayuda que quizá está más cerca de lo que parece.",
          ],
        },
        {
          heading: "Del Seis al Diez: dar y recibir, paciencia y legado",
          paragraphs: [
            "El Seis pesa monedas y las reparte: dar y recibir. El Siete se apoya en una herramienta y mira una planta que crece: paciencia, y preguntarse si el esfuerzo está dando fruto.",
            "El Ocho trabaja con cuidado, moneda tras moneda: la práctica. El Nueve pasea tranquilo por un jardín: lo que has construido para ti. El Diez muestra a una familia de varias generaciones: lo que perdura y lo que se transmite.",
          ],
        },
        {
          heading: "Cuando salen Oros",
          paragraphs: [
            "Muchos Oros en una lectura pueden indicar que el dinero, el trabajo, la salud o el hogar forman parte de la pregunta. Quizá ayuden más los pasos prácticos que las grandes ideas.",
            "La cara oculta de la tierra es aferrarse demasiado, o trabajar sin descanso. Una carta de Oros puede preguntarte qué sería suficiente.",
          ],
        },
      ],
      prompts: ["¿Qué estás construyendo poco a poco ahora mismo?", "¿Cómo sería «suficiente» para ti este mes?"],
    },
  },
  {
    id: "the-court-cards",
    cards: ["page-of-cups", "knight-of-swords", "queen-of-pentacles", "king-of-wands"],
    en: {
      title: "The court cards",
      summary: "Page, Knight, Queen and King as ways of being, not only as other people.",
      sections: [
        {
          heading: "Sixteen figures",
          paragraphs: [
            "Each suit has four court cards: Page, Knight, Queen and King. That makes sixteen figures, and many readers find them the hardest cards to read.",
            "They are often read as other people in your life. It can help more to read them as ways of being that you, or anyone, can step into.",
          ],
        },
        {
          heading: "Four ranks, four stages",
          paragraphs: [
            "The Page is curious and new: a learner, a message, a first try. The Knight is in motion: going after something, sometimes too fast.",
            "The Queen holds the suit from the inside: she understands it and looks after it. The King holds it from the outside: he directs it, decides and takes responsibility.",
          ],
        },
        {
          heading: "Rank plus suit",
          paragraphs: [
            "As with the numbers, add the rank to the suit. The Page of Cups: curiosity about a feeling, a first try at saying it. The Knight of Swords: an idea charging ahead, maybe without listening.",
            "The Queen of Pentacles: care that feeds and steadies. The King of Wands: a vision, and the will to lead it.",
          ],
        },
        {
          heading: "Who is this, in you?",
          paragraphs: [
            "When a court card comes up, you can ask: where am I acting like this? Where could I? Or: who around me acts like this, and what does it stir up in me?",
            "The gender and age in the images are just pictures. Anyone can be a Queen or a Page.",
          ],
        },
      ],
      prompts: [
        "Which of the sixteen court cards feels most like you this week?",
        "Which one would you like to borrow a little from?",
      ],
    },
    es: {
      title: "Las figuras de la corte",
      summary: "Sota, Caballero, Reina y Rey como formas de ser, no solo como otras personas.",
      sections: [
        {
          heading: "Dieciséis figuras",
          paragraphs: [
            "Cada palo tiene cuatro figuras: Sota, Caballero, Reina y Rey. Son dieciséis en total, y a mucha gente le parecen las cartas más difíciles de leer.",
            "A menudo se leen como otras personas de tu vida. Puede ayudarte más leerlas como formas de ser que tú, o cualquiera, puede adoptar.",
          ],
        },
        {
          heading: "Cuatro rangos, cuatro etapas",
          paragraphs: [
            "La Sota es curiosa y nueva: alguien que aprende, un mensaje, un primer intento. El Caballero está en movimiento: va a por algo, a veces demasiado deprisa.",
            "La Reina sostiene el palo desde dentro: lo entiende y lo cuida. El Rey lo sostiene desde fuera: lo dirige, decide y asume la responsabilidad.",
          ],
        },
        {
          heading: "Rango más palo",
          paragraphs: [
            "Como con los números, suma el rango al palo. La Sota de Copas: curiosidad por una emoción, un primer intento de decirla. El Caballero de Espadas: una idea que avanza a la carga, quizá sin escuchar.",
            "La Reina de Oros: un cuidado que alimenta y da estabilidad. El Rey de Bastos: una visión y la voluntad de liderarla.",
          ],
        },
        {
          heading: "¿Quién es esta figura en ti?",
          paragraphs: [
            "Cuando sale una figura, puedes preguntarte: ¿dónde estoy actuando así? ¿Dónde podría hacerlo? O bien: ¿quién a mi alrededor actúa así y qué me despierta?",
            "El género y la edad de las imágenes son solo dibujos. Cualquiera puede ser una Reina o una Sota.",
          ],
        },
      ],
      prompts: [
        "¿Qué figura de las dieciséis se parece más a ti esta semana?",
        "¿De cuál te gustaría tomar algo prestado?",
      ],
    },
  },
];

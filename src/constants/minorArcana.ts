import { Card } from "@/types";
import { EXPANDED_MINOR } from "./expandedDescriptions";

// ─── Wands ────────────────────────────────────────────────────────────────────

export const WANDS: Card[] = [
  {
    id: "ace-of-wands",
    number: 1,
    name: "Ace of Wands",
    keywords: ["spark", "inspiration", "new beginnings", "creative energy", "potential"],
    imageUrl: "/images/cards/wands/ace-of-wands.png",
    suit: "wands",
    description: {
      en: "A new creative pulse moves through you. The Ace of Wands marks the ignition point — the moment before the idea becomes action — and asks what you are willing to begin.",
      es: "Un nuevo impulso creativo se mueve a través de ti. El As de Bastos marca el punto de ignición — el momento antes de que la idea se convierta en acción — y pregunta qué estás dispuesto a comenzar.",
    },
  },
  {
    id: "two-of-wands",
    number: 2,
    name: "Two of Wands",
    keywords: ["planning", "vision", "bold decisions", "future", "expansion"],
    imageUrl: "/images/cards/wands/two-of-wands.png",
    suit: "wands",
    description: {
      en: "You have already taken the first steps, and now you stand at a crossroads of possibility. The Two of Wands invites you to lift your gaze beyond the immediate and consider where you truly want to go.",
      es: "Ya has dado los primeros pasos, y ahora estás ante una encrucijada de posibilidades. El Dos de Bastos te invita a elevar la mirada más allá de lo inmediato y considerar adónde realmente quieres ir.",
    },
  },
  {
    id: "three-of-wands",
    number: 3,
    name: "Three of Wands",
    keywords: ["expansion", "foresight", "progress", "enterprise", "waiting"],
    imageUrl: "/images/cards/wands/three-of-wands.png",
    suit: "wands",
    description: {
      en: "What you set in motion is already reaching farther than you can see. The Three of Wands asks you to trust the momentum you have built and remain patient while results unfold.",
      es: "Lo que pusiste en marcha ya está alcanzando más lejos de lo que puedes ver. El Tres de Bastos te pide que confíes en el impulso que has construido y permanezcas paciente mientras los resultados se desarrollan.",
    },
  },
  {
    id: "four-of-wands",
    number: 4,
    name: "Four of Wands",
    keywords: ["celebration", "homecoming", "stability", "joy", "foundations"],
    imageUrl: "/images/cards/wands/four-of-wands.png",
    suit: "wands",
    description: {
      en: "A moment of arrival — of stepping back to honor what has been built. The Four of Wands celebrates foundation, belonging, and the quiet joy of having somewhere to return to.",
      es: "Un momento de llegada — de dar un paso atrás para honrar lo que se ha construido. El Cuatro de Bastos celebra los cimientos, la pertenencia y la alegría silenciosa de tener un lugar al que regresar.",
    },
  },
  {
    id: "five-of-wands",
    number: 5,
    name: "Five of Wands",
    keywords: ["conflict", "competition", "tension", "scattered energy", "friction"],
    imageUrl: "/images/cards/wands/five-of-wands.png",
    suit: "wands",
    description: {
      en: "Multiple forces are pulling in different directions. The Five of Wands reflects the friction that arises when energies clash — and asks whether the struggle is productive or simply exhausting.",
      es: "Múltiples fuerzas tiran en diferentes direcciones. El Cinco de Bastos refleja la fricción que surge cuando las energías chocan — y pregunta si la lucha es productiva o simplemente agotadora.",
    },
  },
  {
    id: "six-of-wands",
    number: 6,
    name: "Six of Wands",
    keywords: ["victory", "recognition", "confidence", "success", "achievement"],
    imageUrl: "/images/cards/wands/six-of-wands.png",
    suit: "wands",
    description: {
      en: "Something you worked for is being acknowledged. The Six of Wands reflects a moment of earned confidence — and gently asks whether you can receive recognition without losing your footing.",
      es: "Algo por lo que trabajaste está siendo reconocido. El Seis de Bastos refleja un momento de confianza ganada — y pregunta suavemente si puedes recibir el reconocimiento sin perder tu equilibrio.",
    },
  },
  {
    id: "seven-of-wands",
    number: 7,
    name: "Seven of Wands",
    keywords: ["perseverance", "defense", "standing firm", "challenge", "conviction"],
    imageUrl: "/images/cards/wands/seven-of-wands.png",
    suit: "wands",
    description: {
      en: "You are holding your ground against pressure from many sides. The Seven of Wands honors the courage it takes to stand by what matters — and asks how long that stance can truly be sustained.",
      es: "Estás manteniendo tu posición bajo presión desde múltiples lados. El Siete de Bastos honra el coraje que se necesita para defender lo que importa — y pregunta por cuánto tiempo puede sostenerse realmente esa postura.",
    },
  },
  {
    id: "eight-of-wands",
    number: 8,
    name: "Eight of Wands",
    keywords: ["speed", "momentum", "swift change", "clarity", "movement"],
    imageUrl: "/images/cards/wands/eight-of-wands.png",
    suit: "wands",
    description: {
      en: "Things are moving fast — faster, perhaps, than you expected. The Eight of Wands asks you to stay grounded while remaining open to the rapid shifts that are arriving.",
      es: "Las cosas se mueven rápido — más rápido, quizás, de lo que esperabas. El Ocho de Bastos te pide que te mantengas arraigado mientras permaneces abierto a los cambios rápidos que están llegando.",
    },
  },
  {
    id: "nine-of-wands",
    number: 9,
    name: "Nine of Wands",
    keywords: ["resilience", "perseverance", "near completion", "weariness", "vigilance"],
    imageUrl: "/images/cards/wands/nine-of-wands.png",
    suit: "wands",
    description: {
      en: "You have come far, and the weariness is real. The Nine of Wands honors the battles you have already survived and asks you not to abandon what you have fought for when the end is finally in sight.",
      es: "Has llegado lejos, y el cansancio es real. El Nueve de Bastos honra las batallas que ya has sobrevivido y te pide que no abandones lo que has luchado cuando el final finalmente está a la vista.",
    },
  },
  {
    id: "ten-of-wands",
    number: 10,
    name: "Ten of Wands",
    keywords: ["burden", "overcommitment", "responsibility", "exhaustion", "release"],
    imageUrl: "/images/cards/wands/ten-of-wands.png",
    suit: "wands",
    description: {
      en: "The load has become heavier than it needs to be. The Ten of Wands asks you to look honestly at what you are carrying — and consider what you might lay down with permission.",
      es: "La carga se ha vuelto más pesada de lo que necesita ser. El Diez de Bastos te pide que mires honestamente lo que estás cargando — y consideres qué podrías soltar con permiso.",
    },
  },
  {
    id: "page-of-wands",
    number: 11,
    name: "Page of Wands",
    keywords: ["enthusiasm", "curiosity", "exploration", "new ideas", "messenger"],
    imageUrl: "/images/cards/wands/page-of-wands.png",
    suit: "wands",
    description: {
      en: "Something new is calling your attention with infectious energy. The Page of Wands carries the joy of discovery — the excitement that exists before experience complicates things.",
      es: "Algo nuevo está llamando tu atención con energía contagiosa. El Paje de Bastos lleva la alegría del descubrimiento — la emoción que existe antes de que la experiencia complique las cosas.",
    },
  },
  {
    id: "knight-of-wands",
    number: 12,
    name: "Knight of Wands",
    keywords: ["passion", "impulsiveness", "adventure", "boldness", "restlessness"],
    imageUrl: "/images/cards/wands/knight-of-wands.png",
    suit: "wands",
    description: {
      en: "Full of fire and forward momentum, the Knight of Wands rushes toward what excites him without always calculating the cost. This card asks where your passion is driving you — and whether the destination has been considered.",
      es: "Lleno de fuego e impulso hacia adelante, el Caballero de Bastos se lanza hacia lo que le emociona sin siempre calcular el costo. Esta carta pregunta adónde te está llevando tu pasión — y si el destino ha sido considerado.",
    },
  },
  {
    id: "queen-of-wands",
    number: 13,
    name: "Queen of Wands",
    keywords: ["confidence", "charisma", "warmth", "self-assurance", "independence"],
    imageUrl: "/images/cards/wands/queen-of-wands.png",
    suit: "wands",
    description: {
      en: "She knows her own mind and is unafraid to occupy space. The Queen of Wands invites you to step into your own heat — to lead with warmth and self-trust, without waiting for permission.",
      es: "Ella conoce su propia mente y no teme ocupar espacio. La Reina de Bastos te invita a entrar en tu propio calor — a liderar con calidez y confianza en ti mismo, sin esperar permiso.",
    },
  },
  {
    id: "king-of-wands",
    number: 14,
    name: "King of Wands",
    keywords: ["leadership", "vision", "boldness", "mastery", "inspiration"],
    imageUrl: "/images/cards/wands/king-of-wands.png",
    suit: "wands",
    description: {
      en: "The King of Wands has learned to channel fire into purpose. He speaks to the part of you that knows how to inspire — how to hold a vision with such clarity that others feel it too.",
      es: "El Rey de Bastos ha aprendido a canalizar el fuego en propósito. Habla a esa parte de ti que sabe cómo inspirar — cómo sostener una visión con tanta claridad que los demás también la sienten.",
    },
  },
];

// ─── Cups ─────────────────────────────────────────────────────────────────────

export const CUPS: Card[] = [
  {
    id: "ace-of-cups",
    number: 1,
    name: "Ace of Cups",
    keywords: ["emotional opening", "love", "new feelings", "compassion", "overflow"],
    imageUrl: "/images/cards/cups/ace-of-cups.png",
    suit: "cups",
    description: {
      en: "A wellspring of feeling is available to you right now. The Ace of Cups marks the beginning of an emotional opening — an invitation to let yourself receive, give, and be moved.",
      es: "Un manantial de sentimientos está disponible para ti ahora mismo. El As de Copas marca el comienzo de una apertura emocional — una invitación a dejarte recibir, dar y conmoverte.",
    },
  },
  {
    id: "two-of-cups",
    number: 2,
    name: "Two of Cups",
    keywords: ["connection", "partnership", "mutual recognition", "union", "attraction"],
    imageUrl: "/images/cards/cups/two-of-cups.png",
    suit: "cups",
    description: {
      en: "Two people — or two parts of yourself — recognize something true in each other. The Two of Cups speaks to the power of genuine meeting: the moment when you are truly seen and you truly see.",
      es: "Dos personas — o dos partes de ti mismo — reconocen algo verdadero el uno en el otro. El Dos de Copas habla del poder del encuentro genuino: el momento en que eres verdaderamente visto y verdaderamente ves.",
    },
  },
  {
    id: "three-of-cups",
    number: 3,
    name: "Three of Cups",
    keywords: ["celebration", "friendship", "community", "joy", "abundance"],
    imageUrl: "/images/cards/cups/three-of-cups.png",
    suit: "cups",
    description: {
      en: "There is richness in gathering — in the laughter and nourishment that comes from being with people who know you. The Three of Cups is an invitation to receive the joy of belonging.",
      es: "Hay riqueza en reunirse — en la risa y el nutrimiento que proviene de estar con personas que te conocen. El Tres de Copas es una invitación a recibir la alegría de pertenecer.",
    },
  },
  {
    id: "four-of-cups",
    number: 4,
    name: "Four of Cups",
    keywords: ["apathy", "withdrawal", "contemplation", "discontent", "reassessment"],
    imageUrl: "/images/cards/cups/four-of-cups.png",
    suit: "cups",
    description: {
      en: "Something is being offered, but you are looking away. The Four of Cups asks you to examine what you are disenchanted with — and whether what you seek might already be within reach.",
      es: "Algo se está ofreciendo, pero estás mirando hacia otro lado. El Cuatro de Copas te pide que examines con qué estás desencantado — y si lo que buscas podría ya estar al alcance.",
    },
  },
  {
    id: "five-of-cups",
    number: 5,
    name: "Five of Cups",
    keywords: ["grief", "loss", "regret", "what remains", "mourning"],
    imageUrl: "/images/cards/cups/five-of-cups.png",
    suit: "cups",
    description: {
      en: "There has been a loss, and the grief is real. The Five of Cups does not ask you to minimize it — but gently points toward the cups that remain standing, and what still endures.",
      es: "Ha habido una pérdida, y el dolor es real. El Cinco de Copas no te pide que lo minimices — pero señala suavemente las copas que permanecen de pie, y lo que todavía perdura.",
    },
  },
  {
    id: "six-of-cups",
    number: 6,
    name: "Six of Cups",
    keywords: ["nostalgia", "innocence", "past", "memory", "childhood"],
    imageUrl: "/images/cards/cups/six-of-cups.png",
    suit: "cups",
    description: {
      en: "The past has resurfaced — a memory, a place, a feeling you once knew. The Six of Cups asks what you are reaching for in that remembering, and whether the past holds comfort or something unfinished.",
      es: "El pasado ha resurgido — un recuerdo, un lugar, un sentimiento que alguna vez conociste. El Seis de Copas pregunta qué estás buscando en ese recuerdo, y si el pasado guarda consuelo o algo inacabado.",
    },
  },
  {
    id: "seven-of-cups",
    number: 7,
    name: "Seven of Cups",
    keywords: ["fantasy", "illusion", "choices", "wishful thinking", "confusion"],
    imageUrl: "/images/cards/cups/seven-of-cups.png",
    suit: "cups",
    description: {
      en: "The imagination is overflowing with possibilities, not all of them grounded in reality. The Seven of Cups invites you to look closely at what you are projecting — and distinguish between what is truly possible and what you are using to avoid the present.",
      es: "La imaginación desborda de posibilidades, no todas arraigadas en la realidad. El Siete de Copas te invita a mirar de cerca lo que estás proyectando — y distinguir entre lo que es verdaderamente posible y lo que usas para evitar el presente.",
    },
  },
  {
    id: "eight-of-cups",
    number: 8,
    name: "Eight of Cups",
    keywords: ["walking away", "transition", "seeking meaning", "abandonment", "courage"],
    imageUrl: "/images/cards/cups/eight-of-cups.png",
    suit: "cups",
    description: {
      en: "You are leaving something behind — not because it failed, but because it no longer holds what you need. The Eight of Cups honors the courage it takes to walk toward a more authentic life, even when the path is uncertain.",
      es: "Estás dejando algo atrás — no porque haya fallado, sino porque ya no contiene lo que necesitas. El Ocho de Copas honra el coraje que se necesita para caminar hacia una vida más auténtica, incluso cuando el camino es incierto.",
    },
  },
  {
    id: "nine-of-cups",
    number: 9,
    name: "Nine of Cups",
    keywords: ["contentment", "wishes fulfilled", "satisfaction", "gratitude", "abundance"],
    imageUrl: "/images/cards/cups/nine-of-cups.png",
    suit: "cups",
    description: {
      en: "Something you longed for has arrived — or perhaps you have simply learned to recognize what you already have. The Nine of Cups asks you to fully inhabit your satisfaction without immediately reaching for the next thing.",
      es: "Algo que anhelabas ha llegado — o quizás simplemente has aprendido a reconocer lo que ya tienes. El Nueve de Copas te pide que habites plenamente tu satisfacción sin alcanzar inmediatamente lo siguiente.",
    },
  },
  {
    id: "ten-of-cups",
    number: 10,
    name: "Ten of Cups",
    keywords: ["harmony", "fulfillment", "emotional completion", "family", "lasting joy"],
    imageUrl: "/images/cards/cups/ten-of-cups.png",
    suit: "cups",
    description: {
      en: "A moment of profound contentment — the kind that is earned through presence and care rather than perfection. The Ten of Cups asks whether you can let yourself arrive, rest, and recognize that this is enough.",
      es: "Un momento de profundo contentamiento — el tipo que se gana a través de la presencia y el cuidado en lugar de la perfección. El Diez de Copas pregunta si puedes dejarte llegar, descansar y reconocer que esto es suficiente.",
    },
  },
  {
    id: "page-of-cups",
    number: 11,
    name: "Page of Cups",
    keywords: ["sensitivity", "intuition", "creative openness", "dreaming", "tenderness"],
    imageUrl: "/images/cards/cups/page-of-cups.png",
    suit: "cups",
    description: {
      en: "Something tender is stirring — an intuitive nudge, a creative pull, a feeling you can't quite name. The Page of Cups asks you to honor what is delicate and emerging, without forcing it into shape too quickly.",
      es: "Algo tierno está agitándose — un impulso intuitivo, una atracción creativa, un sentimiento que no puedes nombrar del todo. El Paje de Copas te pide que honres lo que es delicado y emergente, sin forzarlo a tomar forma demasiado rápido.",
    },
  },
  {
    id: "knight-of-cups",
    number: 12,
    name: "Knight of Cups",
    keywords: ["romanticism", "idealism", "following the heart", "charm", "longing"],
    imageUrl: "/images/cards/cups/knight-of-cups.png",
    suit: "cups",
    description: {
      en: "He rides toward what moves him, led by feeling rather than strategy. The Knight of Cups speaks to the part of you that is guided by beauty and longing — and asks whether the heart knows where it's going.",
      es: "Cabalga hacia lo que lo conmueve, guiado por el sentimiento más que por la estrategia. El Caballero de Copas habla a esa parte de ti que es guiada por la belleza y el anhelo — y pregunta si el corazón sabe adónde va.",
    },
  },
  {
    id: "queen-of-cups",
    number: 13,
    name: "Queen of Cups",
    keywords: ["empathy", "emotional intelligence", "compassion", "depth", "nurturing"],
    imageUrl: "/images/cards/cups/queen-of-cups.png",
    suit: "cups",
    description: {
      en: "She holds space for the full range of human feeling without being overwhelmed by it. The Queen of Cups asks how you are relating to your own emotional landscape — and whether you are offering others the same depth of care you give so freely.",
      es: "Ella sostiene espacio para toda la gama de sentimientos humanos sin ser abrumada por ellos. La Reina de Copas pregunta cómo te estás relacionando con tu propio paisaje emocional — y si estás ofreciendo a los demás la misma profundidad de cuidado que das tan libremente.",
    },
  },
  {
    id: "king-of-cups",
    number: 14,
    name: "King of Cups",
    keywords: ["emotional mastery", "balance", "wisdom", "compassion", "steadiness"],
    imageUrl: "/images/cards/cups/king-of-cups.png",
    suit: "cups",
    description: {
      en: "He has learned to navigate deep waters without losing himself. The King of Cups speaks to the part of you that can hold both feeling and steadiness — present with emotion without being controlled by it.",
      es: "Ha aprendido a navegar aguas profundas sin perderse a sí mismo. El Rey de Copas habla a esa parte de ti que puede sostener tanto el sentimiento como la estabilidad — presente con la emoción sin ser controlado por ella.",
    },
  },
];

// ─── Swords ───────────────────────────────────────────────────────────────────

export const SWORDS: Card[] = [
  {
    id: "ace-of-swords",
    number: 1,
    name: "Ace of Swords",
    keywords: ["clarity", "breakthrough", "truth", "new perspective", "insight"],
    imageUrl: "/images/cards/swords/ace-of-swords.png",
    suit: "swords",
    description: {
      en: "A moment of piercing clarity has arrived — the kind that cuts through confusion and reveals what is actually true. The Ace of Swords asks you to trust the insight that has surfaced, even if it requires courage to act on it.",
      es: "Ha llegado un momento de claridad penetrante — el tipo que corta la confusión y revela lo que es realmente verdad. El As de Espadas te pide que confíes en la perspectiva que ha surgido, incluso si requiere coraje actuar en consecuencia.",
    },
  },
  {
    id: "two-of-swords",
    number: 2,
    name: "Two of Swords",
    keywords: ["indecision", "stalemate", "avoidance", "blocked perception", "tension"],
    imageUrl: "/images/cards/swords/two-of-swords.png",
    suit: "swords",
    description: {
      en: "You are holding two truths in tension, unwilling or unable to choose between them. The Two of Swords asks what you are protecting yourself from seeing — and what becomes possible when you finally remove the blindfold.",
      es: "Estás sosteniendo dos verdades en tensión, sin voluntad o incapaz de elegir entre ellas. El Dos de Espadas pregunta de qué te estás protegiendo de ver — y qué se vuelve posible cuando finalmente te quitas la venda.",
    },
  },
  {
    id: "three-of-swords",
    number: 3,
    name: "Three of Swords",
    keywords: ["heartbreak", "grief", "painful truth", "sorrow", "loss"],
    imageUrl: "/images/cards/swords/three-of-swords.png",
    suit: "swords",
    description: {
      en: "There is a pain here that cannot be bypassed. The Three of Swords does not soften the loss — but it acknowledges it with unflinching honesty, and reminds you that grief is also a form of love.",
      es: "Hay un dolor aquí que no puede evitarse. El Tres de Espadas no suaviza la pérdida — pero la reconoce con honestidad inquebrantable, y recuerda que el dolor también es una forma de amor.",
    },
  },
  {
    id: "four-of-swords",
    number: 4,
    name: "Four of Swords",
    keywords: ["rest", "recovery", "retreat", "stillness", "restoration"],
    imageUrl: "/images/cards/swords/four-of-swords.png",
    suit: "swords",
    description: {
      en: "The mind has been working too hard, and the body knows it. The Four of Swords asks you to stop — not to surrender, but to restore. What becomes clear in the quiet may be worth more than anything you could force.",
      es: "La mente ha estado trabajando demasiado, y el cuerpo lo sabe. El Cuatro de Espadas te pide que te detengas — no para rendirte, sino para restaurarte. Lo que se aclara en el silencio puede valer más que cualquier cosa que puedas forzar.",
    },
  },
  {
    id: "five-of-swords",
    number: 5,
    name: "Five of Swords",
    keywords: ["conflict", "hollow victory", "loss of honor", "ego", "defeat"],
    imageUrl: "/images/cards/swords/five-of-swords.png",
    suit: "swords",
    description: {
      en: "Something has been won, but at what cost? The Five of Swords asks you to look honestly at the battles you are in — whether winning is truly the point, and what you might be losing in the pursuit of it.",
      es: "Algo se ha ganado, pero ¿a qué costo? El Cinco de Espadas te pide que mires honestamente las batallas en las que estás — si ganar es realmente el punto, y qué podrías estar perdiendo en la búsqueda de ello.",
    },
  },
  {
    id: "six-of-swords",
    number: 6,
    name: "Six of Swords",
    keywords: ["transition", "moving on", "calmer waters", "healing", "passage"],
    imageUrl: "/images/cards/swords/six-of-swords.png",
    suit: "swords",
    description: {
      en: "You are moving away from something difficult — not in defeat, but in search of steadier ground. The Six of Swords speaks to the quiet courage of a transition: carrying what matters forward, leaving what no longer serves behind.",
      es: "Te estás alejando de algo difícil — no en derrota, sino en busca de terreno más firme. El Seis de Espadas habla del silencioso coraje de una transición: llevar hacia adelante lo que importa, dejar atrás lo que ya no sirve.",
    },
  },
  {
    id: "seven-of-swords",
    number: 7,
    name: "Seven of Swords",
    keywords: ["strategy", "cunning", "deception", "acting alone", "avoidance"],
    imageUrl: "/images/cards/swords/seven-of-swords.png",
    suit: "swords",
    description: {
      en: "There is something being done in secret — a plan carried out alone, with care taken not to be seen. The Seven of Swords asks you to examine whether the strategy you're employing is truly serving you, or whether something is being avoided.",
      es: "Hay algo que se hace en secreto — un plan llevado a cabo solo, con cuidado de no ser visto. El Siete de Espadas te pide que examines si la estrategia que estás empleando realmente te sirve, o si se está evitando algo.",
    },
  },
  {
    id: "eight-of-swords",
    number: 8,
    name: "Eight of Swords",
    keywords: ["self-limitation", "restriction", "mental trap", "fear", "victimhood"],
    imageUrl: "/images/cards/swords/eight-of-swords.png",
    suit: "swords",
    description: {
      en: "The barriers you see may be more constructed than real. The Eight of Swords asks you to examine the beliefs that feel like walls — and to consider that the blindfold might be something you are choosing to keep on.",
      es: "Las barreras que ves pueden ser más construidas que reales. El Ocho de Espadas te pide que examines las creencias que se sienten como paredes — y que consideres que la venda puede ser algo que estás eligiendo mantener.",
    },
  },
  {
    id: "nine-of-swords",
    number: 9,
    name: "Nine of Swords",
    keywords: ["anxiety", "nightmares", "mental anguish", "worry", "fear"],
    imageUrl: "/images/cards/swords/nine-of-swords.png",
    suit: "swords",
    description: {
      en: "The mind is in a dark spiral in the early hours when perspective is hardest to find. The Nine of Swords does not dismiss the fear — it asks whether what you are imagining is as certain as it feels at 3 a.m.",
      es: "La mente está en una espiral oscura en las primeras horas cuando la perspectiva es más difícil de encontrar. El Nueve de Espadas no descarta el miedo — pregunta si lo que estás imaginando es tan cierto como se siente a las 3 a.m.",
    },
  },
  {
    id: "ten-of-swords",
    number: 10,
    name: "Ten of Swords",
    keywords: ["ending", "defeat", "rock bottom", "surrender", "finality"],
    imageUrl: "/images/cards/swords/ten-of-swords.png",
    suit: "swords",
    description: {
      en: "This is the end of something — abrupt, final, and harder than expected. The Ten of Swords asks you to stay with what has fallen and not to rush the grief. Endings of this depth are often clearings for what is next.",
      es: "Este es el final de algo — abrupto, definitivo y más difícil de lo esperado. El Diez de Espadas te pide que te quedes con lo que ha caído y no apresures el dolor. Los finales de esta profundidad son a menudo espacios para lo que viene después.",
    },
  },
  {
    id: "page-of-swords",
    number: 11,
    name: "Page of Swords",
    keywords: ["curiosity", "alertness", "sharp mind", "new ideas", "observation"],
    imageUrl: "/images/cards/swords/page-of-swords.png",
    suit: "swords",
    description: {
      en: "A quick, watchful mind is picking up on everything around it. The Page of Swords carries the energy of someone who questions, observes, and wants to understand — and asks where that alertness might be best directed.",
      es: "Una mente rápida y alerta está captando todo lo que la rodea. El Paje de Espadas lleva la energía de alguien que cuestiona, observa y quiere entender — y pregunta hacia dónde podría dirigirse mejor esa vigilancia.",
    },
  },
  {
    id: "knight-of-swords",
    number: 12,
    name: "Knight of Swords",
    keywords: ["directness", "speed", "intellectual charge", "impulsiveness", "ambition"],
    imageUrl: "/images/cards/swords/knight-of-swords.png",
    suit: "swords",
    description: {
      en: "He charges forward on the force of thought alone, cutting through delay and hesitation. The Knight of Swords asks whether the clarity you feel is wisdom — or whether the rush to act is outpacing your judgment.",
      es: "Se lanza hacia adelante solo por la fuerza del pensamiento, cortando el retraso y la hesitación. El Caballero de Espadas pregunta si la claridad que sientes es sabiduría — o si la prisa por actuar está superando tu juicio.",
    },
  },
  {
    id: "queen-of-swords",
    number: 13,
    name: "Queen of Swords",
    keywords: ["clarity", "independence", "sharp perception", "truth", "discernment"],
    imageUrl: "/images/cards/swords/queen-of-swords.png",
    suit: "swords",
    description: {
      en: "She has earned her clarity through experience, and she will not pretend otherwise. The Queen of Swords holds the truth with precision and compassion — and asks you to do the same: to see clearly without cruelty, toward others and yourself.",
      es: "Ha ganado su claridad a través de la experiencia, y no fingirá lo contrario. La Reina de Espadas sostiene la verdad con precisión y compasión — y te pide que hagas lo mismo: ver claramente sin crueldad, hacia los demás y hacia ti mismo.",
    },
  },
  {
    id: "king-of-swords",
    number: 14,
    name: "King of Swords",
    keywords: ["intellect", "authority", "justice", "truth", "analytical mastery"],
    imageUrl: "/images/cards/swords/king-of-swords.png",
    suit: "swords",
    description: {
      en: "He governs with logic and principle, unswayed by emotion or personal preference. The King of Swords speaks to the part of you that knows how to think clearly under pressure — and to lead with integrity rather than ego.",
      es: "Gobierna con lógica y principio, sin dejarse influir por la emoción o la preferencia personal. El Rey de Espadas habla a esa parte de ti que sabe cómo pensar claramente bajo presión — y liderar con integridad en lugar de ego.",
    },
  },
];

// ─── Pentacles ────────────────────────────────────────────────────────────────

export const PENTACLES: Card[] = [
  {
    id: "ace-of-pentacles",
    number: 1,
    name: "Ace of Pentacles",
    keywords: ["opportunity", "prosperity", "new beginnings", "grounding", "potential"],
    imageUrl: "/images/cards/pentacles/ace-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "A new seed is being placed in your hands — a tangible opportunity that, with the right attention, has the potential to become something real. The Ace of Pentacles asks what you are willing to tend with patience and practical care.",
      es: "Una nueva semilla está siendo puesta en tus manos — una oportunidad tangible que, con la atención correcta, tiene el potencial de convertirse en algo real. El As de Oros pregunta qué estás dispuesto a cuidar con paciencia y cuidado práctico.",
    },
  },
  {
    id: "two-of-pentacles",
    number: 2,
    name: "Two of Pentacles",
    keywords: ["balance", "adaptability", "juggling", "flexibility", "change"],
    imageUrl: "/images/cards/pentacles/two-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "Life is asking you to hold more than one thing at once. The Two of Pentacles reflects the dance of keeping many responsibilities in motion — and asks where you are finding flow, and where you are merely barely managing.",
      es: "La vida te pide que sostengas más de una cosa a la vez. El Dos de Oros refleja la danza de mantener muchas responsabilidades en movimiento — y pregunta dónde estás encontrando fluidez, y dónde apenas estás manejando.",
    },
  },
  {
    id: "three-of-pentacles",
    number: 3,
    name: "Three of Pentacles",
    keywords: ["collaboration", "craftsmanship", "skill", "teamwork", "learning"],
    imageUrl: "/images/cards/pentacles/three-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "Good work is rarely done alone. The Three of Pentacles honors the value of collaboration — of bringing your specific skills into conversation with others, and building something together that none could accomplish separately.",
      es: "El buen trabajo rara vez se hace solo. El Tres de Oros honra el valor de la colaboración — de llevar tus habilidades específicas en conversación con otros, y construir algo juntos que ninguno podría lograr por separado.",
    },
  },
  {
    id: "four-of-pentacles",
    number: 4,
    name: "Four of Pentacles",
    keywords: ["security", "holding on", "control", "attachment", "conservation"],
    imageUrl: "/images/cards/pentacles/four-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "Something is being held tightly — a resource, a position, a sense of safety. The Four of Pentacles asks what you are protecting, and whether the grip required to keep it is costing you more than you realize.",
      es: "Algo se está sosteniendo con fuerza — un recurso, una posición, una sensación de seguridad. El Cuatro de Oros pregunta qué estás protegiendo, y si el apretón requerido para mantenerlo te está costando más de lo que te das cuenta.",
    },
  },
  {
    id: "five-of-pentacles",
    number: 5,
    name: "Five of Pentacles",
    keywords: ["hardship", "scarcity", "struggle", "isolation", "feeling left out"],
    imageUrl: "/images/cards/pentacles/five-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "A period of material or emotional scarcity has left its mark. The Five of Pentacles asks you to look toward what shelter and support might be available — and to notice whether pride is keeping you from asking for what you need.",
      es: "Un período de escasez material o emocional ha dejado su huella. El Cinco de Oros te pide que mires hacia qué refugio y apoyo podría estar disponible — y que notes si el orgullo te impide pedir lo que necesitas.",
    },
  },
  {
    id: "six-of-pentacles",
    number: 6,
    name: "Six of Pentacles",
    keywords: ["generosity", "giving", "receiving", "balance of resources", "charity"],
    imageUrl: "/images/cards/pentacles/six-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "Resources are moving between hands — and the question is whether they are moving with equity. The Six of Pentacles asks you to examine your relationship with giving and receiving: where there is generosity, and where there might be imbalance.",
      es: "Los recursos se mueven entre manos — y la pregunta es si se mueven con equidad. El Seis de Oros te pide que examines tu relación con dar y recibir: dónde hay generosidad, y dónde podría haber desequilibrio.",
    },
  },
  {
    id: "seven-of-pentacles",
    number: 7,
    name: "Seven of Pentacles",
    keywords: ["patience", "investment", "long-term view", "waiting", "assessment"],
    imageUrl: "/images/cards/pentacles/seven-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "You have planted something and now you must wait. The Seven of Pentacles honors the long game — the willingness to tend what you have started without demanding immediate results.",
      es: "Has plantado algo y ahora debes esperar. El Siete de Oros honra el juego largo — la disposición a cuidar lo que has comenzado sin exigir resultados inmediatos.",
    },
  },
  {
    id: "eight-of-pentacles",
    number: 8,
    name: "Eight of Pentacles",
    keywords: ["diligence", "mastery", "craft", "focused work", "skill-building"],
    imageUrl: "/images/cards/pentacles/eight-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "You are deep in the work — focused, methodical, building skill through repetition. The Eight of Pentacles speaks to the quiet dignity of doing something well, and the way mastery is built not in leaps but in steady, attentive practice.",
      es: "Estás profundamente en el trabajo — concentrado, metódico, construyendo habilidad a través de la repetición. El Ocho de Oros habla de la silenciosa dignidad de hacer algo bien, y la forma en que la maestría se construye no en saltos sino en una práctica constante y atenta.",
    },
  },
  {
    id: "nine-of-pentacles",
    number: 9,
    name: "Nine of Pentacles",
    keywords: ["self-sufficiency", "refinement", "earned abundance", "independence", "solitude"],
    imageUrl: "/images/cards/pentacles/nine-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "You have built something truly yours — through effort, discernment, and an unwillingness to settle. The Nine of Pentacles asks you to inhabit that abundance fully, and to recognize how far you have come.",
      es: "Has construido algo verdaderamente tuyo — a través del esfuerzo, el discernimiento y la negativa a conformarte. El Nueve de Oros te pide que habites esa abundancia plenamente, y que reconozcas cuánto has avanzado.",
    },
  },
  {
    id: "ten-of-pentacles",
    number: 10,
    name: "Ten of Pentacles",
    keywords: ["legacy", "lasting stability", "family", "fulfillment", "inheritance"],
    imageUrl: "/images/cards/pentacles/ten-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "Something of lasting value has been built — not just for today, but across time. The Ten of Pentacles asks what kind of foundation you are creating: what you want to pass forward, and what you want to be remembered for.",
      es: "Algo de valor duradero ha sido construido — no solo para hoy, sino a través del tiempo. El Diez de Oros pregunta qué tipo de fundamento estás creando: qué quieres pasar hacia adelante, y por qué quieres ser recordado.",
    },
  },
  {
    id: "page-of-pentacles",
    number: 11,
    name: "Page of Pentacles",
    keywords: ["ambition", "study", "grounded curiosity", "new skills", "practicality"],
    imageUrl: "/images/cards/pentacles/page-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "A new area of learning or growth is opening up. The Page of Pentacles carries the careful enthusiasm of someone who wants to understand from the ground up — and asks what you are willing to approach as a genuine beginner.",
      es: "Se está abriendo una nueva área de aprendizaje o crecimiento. El Paje de Oros lleva el entusiasmo cuidadoso de alguien que quiere entender desde los fundamentos — y pregunta a qué estás dispuesto a acercarte como un verdadero principiante.",
    },
  },
  {
    id: "knight-of-pentacles",
    number: 12,
    name: "Knight of Pentacles",
    keywords: ["reliability", "methodical progress", "patience", "dedication", "endurance"],
    imageUrl: "/images/cards/pentacles/knight-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "He moves slowly but does not stop — working through each step with care and commitment. The Knight of Pentacles speaks to the part of you that builds through consistency, and asks whether you are honoring the long, unglamorous work of becoming.",
      es: "Se mueve lentamente pero no se detiene — trabajando cada paso con cuidado y compromiso. El Caballero de Oros habla a esa parte de ti que construye a través de la consistencia, y pregunta si estás honrando el largo y no glamoroso trabajo de convertirte.",
    },
  },
  {
    id: "queen-of-pentacles",
    number: 13,
    name: "Queen of Pentacles",
    keywords: ["nurturing", "practicality", "abundance", "warmth", "groundedness"],
    imageUrl: "/images/cards/pentacles/queen-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "She tends to what matters with both love and good sense. The Queen of Pentacles speaks to the part of you that knows how to create safety, warmth, and plenty — not through grand gestures, but through steady, grounded care.",
      es: "Cuida lo que importa con amor y buen juicio. La Reina de Oros habla a esa parte de ti que sabe cómo crear seguridad, calidez y abundancia — no a través de grandes gestos, sino a través de un cuidado constante y arraigado.",
    },
  },
  {
    id: "king-of-pentacles",
    number: 14,
    name: "King of Pentacles",
    keywords: ["mastery", "abundance", "reliability", "achievement", "provider"],
    imageUrl: "/images/cards/pentacles/king-of-pentacles.png",
    suit: "pentacles",
    description: {
      en: "He has built his world with patience and purpose, and it reflects his values. The King of Pentacles asks what kind of abundance you are building — and whether the life you are creating is truly aligned with what you hold most dear.",
      es: "Ha construido su mundo con paciencia y propósito, y refleja sus valores. El Rey de Oros pregunta qué tipo de abundancia estás construyendo — y si la vida que estás creando está verdaderamente alineada con lo que más valoras.",
    },
  },
];

// ─── Combined Minor Arcana ────────────────────────────────────────────────────

export const MINOR_ARCANA: Card[] = [...WANDS, ...CUPS, ...SWORDS, ...PENTACLES];

for (const card of MINOR_ARCANA) {
  const expanded = EXPANDED_MINOR[card.id];
  if (expanded) card.description = expanded;
}

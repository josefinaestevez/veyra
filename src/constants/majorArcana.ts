import { Card } from "@/types";
import { EXPANDED_MAJOR } from "./expandedDescriptions";

export const MAJOR_ARCANA: Card[] = [
  {
    id: "the-fool",
    number: 0,
    name: "The Fool",
    keywords: ["beginnings", "spontaneity", "innocence", "openness", "leap of faith"],
    imageUrl: "/images/cards/major/the-fool.jpg",
    description: {
      en: "At the threshold of something new, The Fool carries the energy of unburdened beginnings. It speaks to the part of you that is willing to step forward without guarantees — curious, open, and alive to possibility. The invitation here is not recklessness, but trust: trust in the journey itself.",
      es: "En el umbral de algo nuevo, El Loco lleva la energía de los comienzos sin cargas. Habla a esa parte de ti que está dispuesta a avanzar sin garantías — curiosa, abierta y viva ante la posibilidad. La invitación aquí no es la imprudencia, sino la confianza: confianza en el camino mismo.",
    },
  },
  {
    id: "the-magician",
    number: 1,
    name: "The Magician",
    keywords: ["willpower", "skill", "resourcefulness", "manifestation", "action"],
    imageUrl: "/images/cards/major/the-magician.jpg",
    description: {
      en: "The Magician holds all four elemental tools and asks what you are doing with what you already have. This is the card of conscious creation: of gathering your attention, your skills, and your will, and directing them with purpose. Something is possible right now — the question is whether you are reaching for it.",
      es: "El Mago sostiene las cuatro herramientas elementales y pregunta qué estás haciendo con lo que ya tienes. Esta es la carta de la creación consciente: de reunir tu atención, tus habilidades y tu voluntad, y dirigirlos con propósito. Algo es posible ahora mismo — la pregunta es si lo estás alcanzando.",
    },
  },
  {
    id: "the-high-priestess",
    number: 2,
    name: "The High Priestess",
    keywords: ["intuition", "mystery", "inner knowing", "patience", "stillness"],
    imageUrl: "/images/cards/major/the-high-priestess.jpg",
    description: {
      en: "Seated at the threshold of the unseen, The High Priestess guards what cannot be spoken aloud. She represents the deep knowing that lives beneath logic — intuition, pattern recognition, the truth you sense before you can name it. She invites you to be still, and to listen inward.",
      es: "Sentada en el umbral de lo invisible, La Suma Sacerdotisa guarda lo que no puede decirse en voz alta. Representa el conocimiento profundo que vive más allá de la lógica — intuición, reconocimiento de patrones, la verdad que sientes antes de poder nombrarla. Te invita a quedarte quieto y escuchar hacia adentro.",
    },
  },
  {
    id: "the-empress",
    number: 3,
    name: "The Empress",
    keywords: ["nurturing", "abundance", "creativity", "fertility", "nature"],
    imageUrl: "/images/cards/major/the-empress.jpg",
    description: {
      en: "The Empress is the embodiment of abundance, creativity, and the slow generosity of nature. She speaks to the part of you that creates, nurtures, and allows things to grow at their own pace. Her presence asks whether you are tending to yourself and to what you love with patience and care.",
      es: "La Emperatriz es la encarnación de la abundancia, la creatividad y la generosidad lenta de la naturaleza. Habla a esa parte de ti que crea, nutre y permite que las cosas crezcan a su propio ritmo. Su presencia pregunta si te estás cuidando a ti mismo y a lo que amas con paciencia y cariño.",
    },
  },
  {
    id: "the-emperor",
    number: 4,
    name: "The Emperor",
    keywords: ["structure", "authority", "stability", "discipline", "leadership"],
    imageUrl: "/images/cards/major/the-emperor.jpg",
    description: {
      en: "Where The Empress flows, The Emperor structures. He represents the inner authority that knows how to hold ground — clear about its values, steady in its commitments, capable of building something that lasts. This card asks: where do you need more structure, and where might you be gripping too tightly?",
      es: "Donde La Emperatriz fluye, El Emperador estructura. Representa la autoridad interior que sabe cómo mantenerse firme — clara en sus valores, estable en sus compromisos, capaz de construir algo que perdure. Esta carta pregunta: ¿dónde necesitas más estructura, y dónde podrías estar aferrándote demasiado?",
    },
  },
  {
    id: "the-hierophant",
    number: 5,
    name: "The Hierophant",
    keywords: ["tradition", "guidance", "belief", "conformity", "institution"],
    imageUrl: "/images/cards/major/the-hierophant.jpg",
    description: {
      en: "The Hierophant stands at the intersection of personal belief and inherited tradition. He asks how you relate to the systems of meaning you were given: do they still serve you? Are you following them consciously, or by default? This is a card of examined faith — in institutions, in teachers, and in yourself.",
      es: "El Sumo Sacerdote se sitúa en la intersección entre la creencia personal y la tradición heredada. Pregunta cómo te relacionas con los sistemas de significado que te fueron dados: ¿aún te sirven? ¿Los sigues conscientemente o por costumbre? Esta es una carta de fe examinada — en las instituciones, en los maestros y en ti mismo.",
    },
  },
  {
    id: "the-lovers",
    number: 6,
    name: "The Lovers",
    keywords: ["choice", "alignment", "values", "partnership", "harmony"],
    imageUrl: "/images/cards/major/the-lovers.jpg",
    description: {
      en: "Often misread as purely romantic, The Lovers is fundamentally a card of alignment and choice. It speaks to the moment when two paths diverge and a decision must be made — not between right and wrong, but between two genuine expressions of who you could be. What you choose here reflects what you truly value.",
      es: "A menudo malinterpretada como puramente romántica, Los Amantes es fundamentalmente una carta de alineación y elección. Habla del momento en que dos caminos divergen y debe tomarse una decisión — no entre el bien y el mal, sino entre dos expresiones genuinas de quién podrías ser. Lo que eliges aquí refleja lo que verdaderamente valoras.",
    },
  },
  {
    id: "the-chariot",
    number: 7,
    name: "The Chariot",
    keywords: ["determination", "control", "victory", "focus", "momentum"],
    imageUrl: "/images/cards/major/the-chariot.jpg",
    description: {
      en: "The Chariot moves forward through the tension of opposing forces held in check by will and focus. It is the card of momentum earned through discipline — of knowing what you want and refusing to be pulled in conflicting directions. The question it poses is not whether you can move, but whether you are steering.",
      es: "El Carro avanza a través de la tensión de fuerzas opuestas contenidas por la voluntad y el enfoque. Es la carta del impulso ganado a través de la disciplina — de saber lo que quieres y negarte a ser arrastrado en direcciones contradictorias. La pregunta que plantea no es si puedes moverte, sino si estás dirigiendo.",
    },
  },
  {
    id: "strength",
    number: 8,
    name: "Strength",
    keywords: ["courage", "patience", "compassion", "inner power", "resilience"],
    imageUrl: "/images/cards/major/strength.jpg",
    description: {
      en: "Strength depicts a figure gently taming a lion — not through domination, but through calm, patient presence. This is inner strength: the kind that doesn't force or shout, but holds steady in the face of fear or impulse. It asks what you are meeting with courage rather than control, and what softness might be more powerful than hardness.",
      es: "La Fuerza muestra a una figura domando suavemente a un león — no a través de la dominación, sino de una presencia serena y paciente. Esta es la fuerza interior: la que no fuerza ni grita, pero que se mantiene firme ante el miedo o el impulso. Pregunta a qué te enfrentas con coraje en lugar de control, y qué suavidad podría ser más poderosa que la dureza.",
    },
  },
  {
    id: "the-hermit",
    number: 9,
    name: "The Hermit",
    keywords: ["introspection", "solitude", "guidance", "soul-searching", "wisdom"],
    imageUrl: "/images/cards/major/the-hermit.jpg",
    description: {
      en: "Alone on a mountain with only a lantern, The Hermit represents the journey inward that no one else can take for you. This is the wisdom that comes from solitude and honest self-inquiry — not isolation, but the deliberate withdrawal that allows you to hear your own voice clearly. The light he carries is meant to guide others as well as himself.",
      es: "Solo en una montaña con solo una linterna, El Ermitaño representa el viaje interior que nadie más puede hacer por ti. Esta es la sabiduría que viene de la soledad y la búsqueda honesta de uno mismo — no el aislamiento, sino el retiro deliberado que te permite escuchar tu propia voz con claridad. La luz que lleva está destinada a guiar a otros además de a sí mismo.",
    },
  },
  {
    id: "wheel-of-fortune",
    number: 10,
    name: "Wheel of Fortune",
    keywords: ["cycles", "change", "luck", "turning point", "destiny"],
    imageUrl: "/images/cards/major/wheel-of-fortune.jpg",
    description: {
      en: "The Wheel turns — and that is its entire teaching. What rises will fall; what falls will rise. This card invites you to observe where you are in a cycle without clinging to the good or fearing the difficult. It asks: what remains constant in you as everything around you shifts?",
      es: "La Rueda gira — y esa es toda su enseñanza. Lo que sube bajará; lo que baja subirá. Esta carta te invita a observar dónde estás en un ciclo sin aferrarte a lo bueno ni temer lo difícil. Pregunta: ¿qué permanece constante en ti mientras todo a tu alrededor cambia?",
    },
  },
  {
    id: "justice",
    number: 11,
    name: "Justice",
    keywords: ["fairness", "truth", "cause and effect", "accountability", "clarity"],
    imageUrl: "/images/cards/major/justice.jpg",
    description: {
      en: "Justice holds the scales with steady hands — not blind, but clear-eyed. This is the card of cause and effect, of the honest reckoning that comes when we look at our choices without softening them. It asks for truth over comfort: where have your actions brought you, and what does that tell you about what to do next?",
      es: "La Justicia sostiene las balanzas con manos firmes — no ciega, sino de ojos claros. Esta es la carta de la causa y el efecto, del ajuste honesto que llega cuando miramos nuestras elecciones sin suavizarlas. Pide verdad sobre comodidad: ¿adónde te han llevado tus acciones, y qué te dice eso sobre qué hacer a continuación?",
    },
  },
  {
    id: "the-hanged-man",
    number: 12,
    name: "The Hanged Man",
    keywords: ["suspension", "surrender", "new perspective", "waiting", "release"],
    imageUrl: "/images/cards/major/the-hanged-man.jpg",
    description: {
      en: "Suspended willingly, The Hanged Man has chosen to stop. He represents the necessary pause — the liminal state where something must be relinquished before something new can arrive. This is not defeat; it is the wisdom of surrender. What are you holding onto that is keeping you stuck, and what might become visible if you let it go?",
      es: "Suspendido voluntariamente, El Colgado ha elegido detenerse. Representa la pausa necesaria — el estado liminal donde algo debe ser soltado antes de que algo nuevo pueda llegar. Esto no es derrota; es la sabiduría de la rendición. ¿A qué te estás aferrando que te mantiene atascado, y qué podría volverse visible si lo dejaras ir?",
    },
  },
  {
    id: "death",
    number: 13,
    name: "Death",
    keywords: ["transformation", "endings", "transition", "letting go", "renewal"],
    imageUrl: "/images/cards/major/death.jpg",
    description: {
      en: "Rarely about physical endings, Death is the most honest card in the deck about the nature of change. It speaks to the transitions that ask us to let go of who we were — a phase, a relationship, an identity — so that something truer can emerge. The grief it names is real, and so is what follows it.",
      es: "Raramente sobre el fin físico, La Muerte es la carta más honesta del mazo sobre la naturaleza del cambio. Habla de las transiciones que nos piden soltar quiénes éramos — una etapa, una relación, una identidad — para que algo más verdadero pueda emerger. El duelo que nombra es real, y también lo es lo que le sigue.",
    },
  },
  {
    id: "temperance",
    number: 14,
    name: "Temperance",
    keywords: ["balance", "moderation", "patience", "purpose", "integration"],
    imageUrl: "/images/cards/major/temperance.jpg",
    description: {
      en: "Temperance pours water between two cups — patient, precise, unhurried. It is the art of integration: bringing opposing forces into a sustainable balance over time. This card speaks to the long work of becoming whole, of finding the middle path not as compromise but as something crafted with care and intention.",
      es: "La Templanza vierte agua entre dos copas — paciente, precisa, sin prisa. Es el arte de la integración: traer fuerzas opuestas a un equilibrio sostenible a lo largo del tiempo. Esta carta habla del largo trabajo de volverse entero, de encontrar el camino del medio no como compromiso sino como algo elaborado con cuidado e intención.",
    },
  },
  {
    id: "the-devil",
    number: 15,
    name: "The Devil",
    keywords: ["attachment", "restriction", "shadow", "materialism", "patterns"],
    imageUrl: "/images/cards/major/the-devil.jpg",
    description: {
      en: "The Devil shows two figures chained to a pedestal — but the chains are loose, easy to remove. This is the card of attachment and illusion: the patterns, behaviors, and beliefs that hold us captive not through force, but through our own unwillingness to examine them. It is an invitation to look honestly at what you keep choosing, and to ask why.",
      es: "El Diablo muestra dos figuras encadenadas a un pedestal — pero las cadenas están flojas, fáciles de quitar. Esta es la carta del apego y la ilusión: los patrones, comportamientos y creencias que nos mantienen cautivos no por la fuerza, sino por nuestra propia falta de voluntad para examinarlos. Es una invitación a mirar honestamente lo que sigues eligiendo, y a preguntarte por qué.",
    },
  },
  {
    id: "the-tower",
    number: 16,
    name: "The Tower",
    keywords: ["disruption", "revelation", "upheaval", "awakening", "release"],
    imageUrl: "/images/cards/major/the-tower.jpg",
    description: {
      en: "The Tower is sudden, disruptive, and — often — necessary. It speaks to the collapse of structures built on unstable ground: false certainties, convenient illusions, walls erected to avoid difficult truths. What falls was already fragile. The discomfort it brings is real, but it clears space for something built on firmer ground.",
      es: "La Torre es repentina, disruptiva y — a menudo — necesaria. Habla del colapso de estructuras construidas sobre terreno inestable: falsas certezas, ilusiones convenientes, muros erigidos para evitar verdades difíciles. Lo que cae ya era frágil. La incomodidad que trae es real, pero despeja espacio para algo construido sobre terreno más firme.",
    },
  },
  {
    id: "the-star",
    number: 17,
    name: "The Star",
    keywords: ["hope", "healing", "renewal", "serenity", "inspiration"],
    imageUrl: "/images/cards/major/the-star.jpg",
    description: {
      en: "After The Tower, The Star pours water gently onto the earth. This is the card of quiet renewal — of hope that does not demand certainty, of healing that asks only for patience. The Star speaks to the part of you that remains open even after difficulty, that still looks up and finds something worth reaching toward.",
      es: "Después de La Torre, La Estrella vierte agua suavemente sobre la tierra. Esta es la carta de la renovación tranquila — de la esperanza que no exige certeza, de la curación que solo pide paciencia. La Estrella habla a esa parte de ti que permanece abierta incluso después de la dificultad, que aún mira hacia arriba y encuentra algo hacia lo que vale la pena alcanzar.",
    },
  },
  {
    id: "the-moon",
    number: 18,
    name: "The Moon",
    keywords: ["illusion", "fear", "subconscious", "dreams", "uncertainty"],
    imageUrl: "/images/cards/major/the-moon.jpg",
    description: {
      en: "The Moon illuminates without clarity — its light is beautiful and strange, casting shadows as much as it reveals. This card speaks to the landscape of the unconscious: fears that distort, dreams that carry meaning, the parts of yourself not yet fully seen. It asks you to move through uncertainty without forcing resolution before you are ready.",
      es: "La Luna ilumina sin claridad — su luz es hermosa y extraña, proyectando sombras tanto como revela. Esta carta habla del paisaje del inconsciente: miedos que distorsionan, sueños que llevan significado, las partes de ti mismo que aún no se han visto completamente. Te pide que te muevas a través de la incertidumbre sin forzar la resolución antes de estar listo.",
    },
  },
  {
    id: "the-sun",
    number: 19,
    name: "The Sun",
    keywords: ["joy", "vitality", "success", "clarity", "optimism"],
    imageUrl: "/images/cards/major/the-sun.jpg",
    description: {
      en: "The Sun is warmth without ambiguity — a card of clarity, vitality, and genuine joy. It speaks to the moments when the path ahead is visible, when your energy is replenished, and when something in you feels fully alive. This is not naïve optimism; it is the earned clarity that comes after shadow.",
      es: "El Sol es calidez sin ambigüedad — una carta de claridad, vitalidad y alegría genuina. Habla de los momentos en que el camino adelante es visible, cuando tu energía se repone y cuando algo en ti se siente completamente vivo. Esto no es optimismo ingenuo; es la claridad ganada que llega después de la sombra.",
    },
  },
  {
    id: "judgement",
    number: 20,
    name: "Judgement",
    keywords: ["reflection", "reckoning", "awakening", "absolution", "calling"],
    imageUrl: "/images/cards/major/judgement.jpg",
    description: {
      en: "Judgement depicts figures rising in response to a call — a summons to something larger than the life they have been living. This card speaks to awakening: the moment you hear something true about yourself and can no longer pretend otherwise. It asks what you are being called toward, and what old self you need to release to answer.",
      es: "El Juicio muestra figuras levantándose en respuesta a un llamado — una convocatoria a algo más grande que la vida que han estado viviendo. Esta carta habla del despertar: el momento en que escuchas algo verdadero sobre ti mismo y ya no puedes fingir lo contrario. Pregunta hacia qué estás siendo llamado, y qué yo antiguo necesitas liberar para responder.",
    },
  },
  {
    id: "the-world",
    number: 21,
    name: "The World",
    keywords: ["completion", "integration", "wholeness", "accomplishment", "arrival"],
    imageUrl: "/images/cards/major/the-world.jpg",
    description: {
      en: "The World is the card of arrival — not a destination reached and finished, but a cycle completed with integrity. It speaks to the wholeness that comes from having traveled the full journey: through beginnings and endings, chaos and stillness, loss and return. You are more than you were. This is integration.",
      es: "El Mundo es la carta de la llegada — no un destino alcanzado y terminado, sino un ciclo completado con integridad. Habla de la plenitud que viene de haber recorrido el camino completo: a través de comienzos y finales, caos y quietud, pérdida y retorno. Eres más de lo que eras. Esto es integración.",
    },
  },
];

for (const card of MAJOR_ARCANA) {
  const expanded = EXPANDED_MAJOR[card.id];
  if (expanded) card.description = expanded;
}

export const SPREAD_POSITIONS = ["past", "present", "future"] as const;

import { Card } from "@/types";

/**
 * All 22 Major Arcana cards (Rider-Waite tradition).
 * Keywords are upright meanings — used for display and future LLM prompt construction.
 * imageUrl resolves to /public/images/cards/<id>.png via next/image.
 */
export const MAJOR_ARCANA: Card[] = [
  {
    id: "the-fool",
    number: 0,
    name: "The Fool",
    keywords: ["beginnings", "spontaneity", "innocence", "openness", "leap of faith"],
    imageUrl: "/images/cards/the-fool.png",
  },
  {
    id: "the-magician",
    number: 1,
    name: "The Magician",
    keywords: ["willpower", "skill", "resourcefulness", "manifestation", "action"],
    imageUrl: "/images/cards/the-magician.png",
  },
  {
    id: "the-high-priestess",
    number: 2,
    name: "The High Priestess",
    keywords: ["intuition", "mystery", "inner knowing", "patience", "stillness"],
    imageUrl: "/images/cards/the-high-priestess.png",
  },
  {
    id: "the-empress",
    number: 3,
    name: "The Empress",
    keywords: ["nurturing", "abundance", "creativity", "fertility", "nature"],
    imageUrl: "/images/cards/the-empress.png",
  },
  {
    id: "the-emperor",
    number: 4,
    name: "The Emperor",
    keywords: ["structure", "authority", "stability", "discipline", "leadership"],
    imageUrl: "/images/cards/the-emperor.png",
  },
  {
    id: "the-hierophant",
    number: 5,
    name: "The Hierophant",
    keywords: ["tradition", "guidance", "belief", "conformity", "institution"],
    imageUrl: "/images/cards/the-hierophant.png",
  },
  {
    id: "the-lovers",
    number: 6,
    name: "The Lovers",
    keywords: ["choice", "alignment", "values", "partnership", "harmony"],
    imageUrl: "/images/cards/the-lovers.png",
  },
  {
    id: "the-chariot",
    number: 7,
    name: "The Chariot",
    keywords: ["determination", "control", "victory", "focus", "momentum"],
    imageUrl: "/images/cards/the-chariot.png",
  },
  {
    id: "strength",
    number: 8,
    name: "Strength",
    keywords: ["courage", "patience", "compassion", "inner power", "resilience"],
    imageUrl: "/images/cards/strength.png",
  },
  {
    id: "the-hermit",
    number: 9,
    name: "The Hermit",
    keywords: ["introspection", "solitude", "guidance", "soul-searching", "wisdom"],
    imageUrl: "/images/cards/the-hermit.png",
  },
  {
    id: "wheel-of-fortune",
    number: 10,
    name: "Wheel of Fortune",
    keywords: ["cycles", "change", "luck", "turning point", "destiny"],
    imageUrl: "/images/cards/wheel-of-fortune.png",
  },
  {
    id: "justice",
    number: 11,
    name: "Justice",
    keywords: ["fairness", "truth", "cause and effect", "accountability", "clarity"],
    imageUrl: "/images/cards/justice.png",
  },
  {
    id: "the-hanged-man",
    number: 12,
    name: "The Hanged Man",
    keywords: ["suspension", "surrender", "new perspective", "waiting", "release"],
    imageUrl: "/images/cards/the-hanged-man.png",
  },
  {
    id: "death",
    number: 13,
    name: "Death",
    keywords: ["transformation", "endings", "transition", "letting go", "renewal"],
    imageUrl: "/images/cards/death.png",
  },
  {
    id: "temperance",
    number: 14,
    name: "Temperance",
    keywords: ["balance", "moderation", "patience", "purpose", "integration"],
    imageUrl: "/images/cards/temperance.png",
  },
  {
    id: "the-devil",
    number: 15,
    name: "The Devil",
    keywords: ["attachment", "restriction", "shadow", "materialism", "patterns"],
    imageUrl: "/images/cards/the-devil.png",
  },
  {
    id: "the-tower",
    number: 16,
    name: "The Tower",
    keywords: ["disruption", "revelation", "upheaval", "awakening", "release"],
    imageUrl: "/images/cards/the-tower.png",
  },
  {
    id: "the-star",
    number: 17,
    name: "The Star",
    keywords: ["hope", "healing", "renewal", "serenity", "inspiration"],
    imageUrl: "/images/cards/the-star.png",
  },
  {
    id: "the-moon",
    number: 18,
    name: "The Moon",
    keywords: ["illusion", "fear", "subconscious", "dreams", "uncertainty"],
    imageUrl: "/images/cards/the-moon.png",
  },
  {
    id: "the-sun",
    number: 19,
    name: "The Sun",
    keywords: ["joy", "vitality", "success", "clarity", "optimism"],
    imageUrl: "/images/cards/the-sun.png",
  },
  {
    id: "judgement",
    number: 20,
    name: "Judgement",
    keywords: ["reflection", "reckoning", "awakening", "absolution", "calling"],
    imageUrl: "/images/cards/judgement.png",
  },
  {
    id: "the-world",
    number: 21,
    name: "The World",
    keywords: ["completion", "integration", "wholeness", "accomplishment", "arrival"],
    imageUrl: "/images/cards/the-world.png",
  },
];

export const SPREAD_POSITIONS = ["past", "present", "future"] as const;

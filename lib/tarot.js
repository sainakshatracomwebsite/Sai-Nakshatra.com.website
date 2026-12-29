const TAROT_CARDS = {
  "The Fool": {
    type: "Major Arcana",
    meaning: "New beginnings, curiosity and openness to experience.",
    guidance: "Explore new ideas while thinking through your decisions."
  },
  "The Magician": {
    type: "Major Arcana",
    meaning: "Creativity, skills and using available resources.",
    guidance: "Recognise your abilities and take a practical first step."
  },
  "The High Priestess": {
    type: "Major Arcana",
    meaning: "Reflection, intuition and patience.",
    guidance: "Take time to understand a situation before responding."
  },
  "The Empress": {
    type: "Major Arcana",
    meaning: "Creativity, care and growth.",
    guidance: "Give attention to learning, creativity and supportive connections."
  },
  "The Emperor": {
    type: "Major Arcana",
    meaning: "Structure, responsibility and stability.",
    guidance: "Create a sensible plan and follow it consistently."
  },
  "The Hierophant": {
    type: "Major Arcana",
    meaning: "Learning, tradition and guidance.",
    guidance: "Stay curious and learn from trustworthy sources."
  },
  "The Lovers": {
    type: "Major Arcana",
    meaning: "Choices, values and meaningful connections.",
    guidance: "Make choices that respect your values and other people's boundaries."
  },
  "The Chariot": {
    type: "Major Arcana",
    meaning: "Determination, direction and discipline.",
    guidance: "Focus your energy on one clear goal."
  },
  "Strength": {
    type: "Major Arcana",
    meaning: "Patience, courage and inner confidence.",
    guidance: "Respond to difficulties with calmness and persistence."
  },
  "The Hermit": {
    type: "Major Arcana",
    meaning: "Reflection, independent learning and wisdom.",
    guidance: "Make some quiet time to think about your priorities."
  },
  "Wheel of Fortune": {
    type: "Major Arcana",
    meaning: "Change, cycles and unexpected opportunities.",
    guidance: "Adapt thoughtfully when circumstances change."
  },
  "Justice": {
    type: "Major Arcana",
    meaning: "Fairness, honesty and accountability.",
    guidance: "Consider the facts and treat people fairly."
  },
  "The Hanged Man": {
    type: "Major Arcana",
    meaning: "Patience and seeing things differently.",
    guidance: "A different perspective may help you understand a challenge."
  },
  "Death": {
    type: "Major Arcana",
    meaning: "Transformation and the ending of an old chapter.",
    guidance: "Allow yourself to learn and grow when circumstances change."
  },
  "Temperance": {
    type: "Major Arcana",
    meaning: "Balance, moderation and cooperation.",
    guidance: "Choose a balanced approach instead of rushing."
  },
  "The Devil": {
    type: "Major Arcana",
    meaning: "Attachments, habits and personal awareness.",
    guidance: "Reflect on habits that may be distracting you from your goals."
  },
  "The Tower": {
    type: "Major Arcana",
    meaning: "Unexpected change and reconsidering assumptions.",
    guidance: "When plans change, pause and think through your next steps."
  },
  "The Star": {
    type: "Major Arcana",
    meaning: "Hope, inspiration and renewal.",
    guidance: "Keep a positive outlook while taking realistic action."
  },
  "The Moon": {
    type: "Major Arcana",
    meaning: "Uncertainty, imagination and reflection.",
    guidance: "Check information carefully instead of making assumptions."
  },
  "The Sun": {
    type: "Major Arcana",
    meaning: "Optimism, clarity and achievement.",
    guidance: "Appreciate progress and continue developing your skills."
  },
  "Judgement": {
    type: "Major Arcana",
    meaning: "Reflection, learning and fresh understanding.",
    guidance: "Think about what past experiences have taught you."
  },
  "The World": {
    type: "Major Arcana",
    meaning: "Completion, learning and a sense of progress.",
    guidance: "Recognise what you have accomplished and plan your next goal."
  }
};

const SUITS = {
  Wands: "creativity, motivation and action",
  Cups: "emotions, friendships and understanding",
  Swords: "thinking, communication and decisions",
  Pentacles: "practical skills, learning and stability"
};

const RANKS = [
  "Ace",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Page",
  "Knight",
  "Queen",
  "King"
];

const MINOR_MEANINGS = {
  Ace: "A fresh opportunity or beginning.",
  Two: "Balance, cooperation or a choice.",
  Three: "Growth, teamwork or creative expression.",
  Four: "Stability, planning or taking a pause.",
  Five: "A challenge that encourages reflection.",
  Six: "Progress, support or learning from experience.",
  Seven: "Patience, evaluation or careful thinking.",
  Eight: "Practice, movement or steady effort.",
  Nine: "Reflection, preparation or personal development.",
  Ten: "Completion, responsibility or a new stage.",
  Page: "Curiosity, learning or a new idea.",
  Knight: "Motivation, movement or taking initiative.",
  Queen: "Understanding, maturity or thoughtful guidance.",
  King: "Leadership, responsibility or experience."
};

const MINOR_CARDS = {};

for (const suit of Object.keys(SUITS)) {
  for (const rank of RANKS) {
    MINOR_CARDS[`${rank} of ${suit}`] = {
      type: "Minor Arcana",
      meaning: `${MINOR_MEANINGS[rank]} This card is associated with ${SUITS[suit]}.`,
      guidance:
        `Reflect on ${SUITS[suit]} and consider one practical step you can take.`
    };
  }
}

const ALL_CARDS = {
  ...TAROT_CARDS,
  ...MINOR_CARDS
};

function getCardNames() {
  return Object.keys(ALL_CARDS);
}

function getCardInterpretation(cardName) {
  return ALL_CARDS[cardName] || null;
}

function createSeededRandom(seed) {
  let value = seed >>> 0;

  return function () {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function drawCards(count = 1, seed = Date.now()) {
  if (!Number.isInteger(count) || count < 1 || count > 3) {
    throw new Error("Choose between one and three cards.");
  }

  const names = getCardNames();
  const random = createSeededRandom(seed);
  const available = [...names];
  const drawn = [];

  for (let i = 0; i < count; i++) {
    const index = Math.floor(random() * available.length);
    const name = available.splice(index, 1)[0];

    drawn.push({
      name,
      ...getCardInterpretation(name)
    });
  }

  return drawn;
}

function generateTarotReading(options = {}) {
  const spread = options.spread || "three-card";

  const spreadSizes = {
    "one-card": 1,
    "three-card": 3,
    daily: 1
  };

  if (!Object.prototype.hasOwnProperty.call(spreadSizes, spread)) {
    throw new Error("Unsupported Tarot spread.");
  }

  const count = spreadSizes[spread];
  const cards = drawCards(count, options.seed ?? Date.now());

  const positions = count === 1
    ? ["Reflection"]
    : ["Past influences", "Present reflection", "Possible direction"];

  return {
    success: true,
    type: "tarot-reading",
    spread,
    cards: cards.map((card, index) => ({
      position: positions[index],
      ...card
    })),
    guidance:
      "Use these traditional Tarot symbols as prompts for reflection. They do not predict events or determine your future.",
    disclaimer:
      "Tarot is for entertainment and personal reflection, not a substitute for evidence-based decisions or professional guidance."
  };
}

module.exports = {
  TAROT_CARDS,
  ALL_CARDS,
  getCardNames,
  getCardInterpretation,
  drawCards,
  generateTarotReading
};

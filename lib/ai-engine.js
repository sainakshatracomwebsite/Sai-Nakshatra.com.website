
const {
  RASHI_INTERPRETATIONS,
  NAKSHATRA_INTERPRETATIONS,
  PLANET_INTERPRETATIONS,
  buildBirthProfile
} = require("./interpretation");

const ENGINE_NAME = "Sai Nakshatra Independent Interpretation Engine";
const ENGINE_VERSION = "1.2.0";

const HOUSE_MEANINGS = {
  1: "Identity, self-expression and approach to life",
  2: "Values, resources and communication",
  3: "Communication, courage and practical skills",
  4: "Home, roots and inner foundations",
  5: "Creativity, learning and self-expression",
  6: "Daily routines, responsibilities and service",
  7: "Partnerships and cooperation",
  8: "Transformation and shared resources",
  9: "Higher learning, beliefs and exploration",
  10: "Career, responsibilities and public role",
  11: "Friendships, communities and aspirations",
  12: "Reflection, rest and inner development"
};

// ======================================
// GENERAL HELPERS
// ======================================

function normalizeName(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function findRecord(collection, name) {
  if (!collection || !name) return null;

  const wanted = normalizeName(name);

  const key = Object.keys(collection).find(
    item => normalizeName(item) === wanted
  );

  if (!key) return null;

  return {
    name: key,
    data: collection[key]
  };
}

function toList(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean).map(String);
  }

  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }

  return [];
}

function joinList(value) {
  const items = toList(value);

  return items.length
    ? items.join(", ")
    : "No additional information available.";
}

function validateCalculation(calculation) {
  if (!calculation || calculation.success !== true) {
    throw new Error(
      "A successful birth chart calculation is required."
    );
  }

  const result = buildBirthProfile(calculation);

  if (!result || result.success !== true || !result.profile) {
    throw new Error(
      result?.error || "Unable to build a valid birth profile."
    );
  }

  const planets = calculation.chart?.planets;

  if (
    !planets ||
    typeof planets !== "object" ||
    Array.isArray(planets) ||
    !planets.Moon
  ) {
    throw new Error("Valid planetary chart data is missing.");
  }

  return result.profile;
}

function buildProfile(calculation, sourceProfile) {
  const rashi = findRecord(
    RASHI_INTERPRETATIONS,
    sourceProfile.rashi
  );

  const nakshatra = findRecord(
    NAKSHATRA_INTERPRETATIONS,
    sourceProfile.nakshatra
  );

  if (!rashi || !nakshatra) {
    throw new Error(
      "Unsupported Rashi or Nakshatra information."
    );
  }

  return {
    rashi: rashi.name,
    nakshatra: nakshatra.name,
    pada: sourceProfile.pada ?? null,
    ascendant: sourceProfile.ascendant?.rashi || null
  };
}

function getVerifiedMoonProfile(calculation) {
  const sourceProfile = validateCalculation(calculation);
  const profile = buildProfile(calculation, sourceProfile);
  const moon = calculation.chart.planets.Moon;

  if (
    !moon ||
    normalizeName(moon.rashi) !== normalizeName(profile.rashi) ||
    normalizeName(moon.nakshatra) !== normalizeName(profile.nakshatra)
  ) {
    throw new Error(
      "The Moon placement does not match the verified birth profile."
    );
  }

  return {
    rashi: profile.rashi,
    nakshatra: profile.nakshatra,
    pada: profile.pada,
    ascendant: profile.ascendant
  };
}

// ======================================
// BIRTH CHART SECTIONS
// ======================================

function buildRashiSection(profile) {
  const record = findRecord(
    RASHI_INTERPRETATIONS,
    profile.rashi
  );

  const data = record.data;

  return {
    title: "Your Rashi",
    content:
      `${record.name} is traditionally associated with the ` +
      `${data.element || "traditional"} element and ` +
      `${data.quality || "traditional"} quality.`,
    themes: toList(data.themes),
    strengths: toList(data.strengths),
    challenges: toList(data.challenges)
  };
}

function buildNakshatraSection(profile) {
  const record = findRecord(
    NAKSHATRA_INTERPRETATIONS,
    profile.nakshatra
  );

  const data = record.data;

  return {
    title: "Your Nakshatra",
    content:
      `${record.name} is traditionally associated with ` +
      `the following themes: ${joinList(data.themes)}`,
    themes: toList(data.themes),
    strengths: toList(data.strengths),
    challenges: toList(data.challenges)
  };
}

function buildAscendantSection(profile) {
  return {
    title: "Your Ascendant",
    content: profile.ascendant
      ? `Your Ascendant is ${profile.ascendant}. ` +
        "In traditional Vedic astrology, the Ascendant is " +
        "associated with self-expression and one's approach " +
        "to new experiences."
      : "Ascendant information is unavailable."
  };
}

function buildPlanetaryHighlights(calculation) {
  const planets = calculation.chart.planets;
  const highlights = [];

  for (const [planetName, placement] of Object.entries(planets)) {
    if (!placement || typeof placement !== "object") {
      continue;
    }

    const record = findRecord(
      PLANET_INTERPRETATIONS,
      planetName
    );

    if (!record) continue;

    const data = record.data;
    const house = Number(placement.house);

    highlights.push({
      planet: planetName,
      rashi: placement.rashi || "Unknown",
      nakshatra: placement.nakshatra || "Unknown",
      pada: placement.pada ?? null,

      house:
        Number.isInteger(house) && house >= 1 && house <= 12
          ? house
          : null,

      represents:
        data.represents || "Traditional planetary themes",

      strengths: toList(data.strengths),
      challenges: toList(data.challenges),

      interpretation:
        `${planetName} is traditionally associated with ` +
        `${data.represents || "certain astrological themes"}.`
    });
  }

  return highlights;
}

function buildHouseOverview(calculation) {
  const houses = calculation.chart?.houses;

  if (!houses || typeof houses !== "object") {
    return [];
  }

  let entries;

  if (Array.isArray(houses)) {
    entries = houses.map((item, index) => [
      String(item?.house || index + 1),
      item
    ]);
  } else {
    entries = Object.entries(houses);
  }

  return entries
    .map(([key, item]) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const houseNumber = Number(item.house || key);

      if (
        !Number.isInteger(houseNumber) ||
        houseNumber < 1 ||
        houseNumber > 12
      ) {
        return null;
      }

      return {
        house: houseNumber,
        rashi: item.rashi || "Unknown",
        meaning:
          HOUSE_MEANINGS[houseNumber] ||
          "Traditional house themes",
        planets: Array.isArray(item.planets)
          ? item.planets
          : []
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.house - b.house);
}

function buildReflectionSections(profile) {
  const rashi = findRecord(
    RASHI_INTERPRETATIONS,
    profile.rashi
  );

  const nakshatra = findRecord(
    NAKSHATRA_INTERPRETATIONS,
    profile.nakshatra
  );

  return [
    {
      title: "Personal Strengths",
      content:
        "Traditional Rashi themes include: " +
        joinList(rashi.data.strengths) +
        " Nakshatra themes include: " +
        joinList(nakshatra.data.strengths)
    },
    {
      title: "Areas for Reflection",
      content:
        "Traditional areas for reflection include: " +
        joinList(rashi.data.challenges) +
        " These are reflection prompts, not fixed personality traits."
    },
    {
      title: "Learning and Development",
      content:
        "Build knowledge through curiosity, regular practice " +
        "and a willingness to learn from experience."
    },
    {
      title: "Relationships",
      content:
        "Respectful communication, patience and listening " +
        "can support healthy relationships."
    },
    {
      title: "Personal Growth",
      content:
        "Choose realistic goals and develop them through " +
        "consistent, practical steps."
    }
  ];
}

function buildPlacementReflection(calculation, planetName, title) {
  const placement = calculation.chart?.planets?.[planetName];

  if (!placement || typeof placement !== "object") {
    return null;
  }

  const record = findRecord(
    PLANET_INTERPRETATIONS,
    planetName
  );

  if (!record) return null;

  const house = Number(placement.house);
  const validHouse =
    Number.isInteger(house) && house >= 1 && house <= 12;

  const houseMeaning = validHouse
    ? HOUSE_MEANINGS[house]
    : null;

  return {
    title,
    content:
      `${planetName} is traditionally associated with ` +
      `${record.data.represents || "specific life themes"}. ` +
      `Its recorded sign is ${placement.rashi || "unavailable"}. ` +
      (validHouse
        ? `Its recorded house is ${house}, associated with ${houseMeaning.toLowerCase()}.`
        : "Its house placement is unavailable.") +
      " Consider how these traditional themes relate to " +
      "your own experiences."
  };
}

function buildPersonalFocusSections(calculation, profile) {
  const sections = [
    {
      title: "Your Personal Overview",
      content:
        "This reading explores selected placements in your chart " +
        "as traditional reflection themes. It is separate from " +
        "the technical placement-by-placement Birth Chart report."
    },
    {
      title: "Your Approach to Experiences",
      content: profile.ascendant
        ? `Your ${profile.ascendant} Ascendant is traditionally ` +
          "associated with how a person approaches new experiences " +
          "and expresses themselves."
        : "Your Ascendant placement is not available for this reflection."
    }
  ];

  const moonSection = buildPlacementReflection(
    calculation,
    "Moon",
    "Emotions and Inner Reflection"
  );

  const mercurySection = buildPlacementReflection(
    calculation,
    "Mercury",
    "Thinking and Communication"
  );

  const jupiterSection = buildPlacementReflection(
    calculation,
    "Jupiter",
    "Learning and Exploration"
  );

  const saturnSection = buildPlacementReflection(
    calculation,
    "Saturn",
    "Patience and Responsibility"
  );

  [
    moonSection,
    mercurySection,
    jupiterSection,
    saturnSection
  ].forEach(section => {
    if (section) sections.push(section);
  });

  sections.push({
    title: "A Practical Reflection",
    content:
      "Use these themes as prompts rather than fixed labels. " +
      "Your choices, circumstances, learning and experiences " +
      "matter more than an astrological description."
  });

  return sections;
}

// ======================================
// EXISTING READING FUNCTIONS
// ======================================

function generateBirthChartReading(calculation) {
  const sourceProfile = validateCalculation(calculation);
  const profile = buildProfile(calculation, sourceProfile);

  return {
    success: true,
    engine: ENGINE_NAME,
    engineVersion: ENGINE_VERSION,
    type: "birth-chart-reading",

    profile,

    sections: [
      buildRashiSection(profile),
      buildNakshatraSection(profile),
      buildAscendantSection(profile)
    ],

    planetaryHighlights: buildPlanetaryHighlights(calculation),

    houseOverview: buildHouseOverview(calculation),

    methodology: {
      astrologySystem: "Traditional Vedic astrology",
      houseSystem:
        calculation.chart.houseSystem || "Not specified",
      calculationSystem:
        calculation.chart.calculationSystem || "Not specified"
    },

    disclaimer:
      "This reading presents traditional astrological " +
      "interpretations for learning and reflection. " +
      "Astrology is not scientifically verified and " +
      "does not guarantee future events."
  };
}

function generatePersonalReading(calculation) {
  const sourceProfile = validateCalculation(calculation);
  const profile = buildProfile(calculation, sourceProfile);

  return {
    success: true,
    engine: ENGINE_NAME,
    engineVersion: ENGINE_VERSION,
    type: "personal-reading",

    profile,

    sections: buildPersonalFocusSections(
      calculation,
      profile
    ),

    disclaimer:
      "This is a traditional astrology-inspired reflection, " +
      "not a scientific personality assessment or prediction. " +
      "Your choices and real-life experiences are not determined " +
      "by planetary placements."
  };
}

function generateWeeklyReflection(calculation) {
  const sourceProfile = validateCalculation(calculation);
  const profile = buildProfile(calculation, sourceProfile);

  const rashi = findRecord(
    RASHI_INTERPRETATIONS,
    profile.rashi
  );

  const nakshatra = findRecord(
    NAKSHATRA_INTERPRETATIONS,
    profile.nakshatra
  );

  return {
    success: true,
    engine: ENGINE_NAME,
    engineVersion: ENGINE_VERSION,
    type: "weekly-reflection",

    profile,

    sections: [
      {
        title: "Your Reflection Theme",
        content:
          "Consider these traditional Rashi themes: " +
          joinList(rashi.data.themes)
      },
      {
        title: "Your Nakshatra Theme",
        content:
          "Your traditional Nakshatra themes include: " +
          joinList(nakshatra.data.themes)
      },
      {
        title: "Learning and Responsibilities",
        content:
          "Organise your priorities and make steady progress " +
          "with realistic goals."
      },
      {
        title: "Relationships",
        content:
          "Make time for respectful conversations and " +
          "understanding different viewpoints."
      },
      {
        title: "Personal Development",
        content:
          "Reflect on one skill or habit you would like to develop."
      }
    ],

    disclaimer:
      "This is a general weekly reflection based on birth-chart " +
      "information. It does not calculate current planetary " +
      "transits or predict specific events."
  };
}

// ======================================
// LOVE HOROSCOPE
// ======================================

function generateLoveHoroscope(calculation, message) {
  const sourceProfile = validateCalculation(calculation);
  const profile = buildProfile(calculation, sourceProfile);

  const rashi = findRecord(
    RASHI_INTERPRETATIONS,
    profile.rashi
  );

  const nakshatra = findRecord(
    NAKSHATRA_INTERPRETATIONS,
    profile.nakshatra
  );

  const moonRecord = findRecord(
    PLANET_INTERPRETATIONS,
    "Moon"
  );

  const moonPlacement = calculation.chart.planets.Moon;

  return {
    success: true,
    engine: ENGINE_NAME,
    engineVersion: ENGINE_VERSION,
    type: "love-horoscope",

    profile: {
      rashi: profile.rashi,
      nakshatra: profile.nakshatra,
      pada: profile.pada
    },

    question: String(message || "").trim(),

    sections: [
      {
        title: "Your Relationship Reflection",
        content:
          `Your Moon is recorded in ${profile.rashi} Rashi ` +
          `and ${profile.nakshatra} Nakshatra. ` +
          "In traditional Vedic astrology, these placements " +
          "are used as symbolic themes for emotional reflection."
      },
      {
        title: "Emotional Themes",
        content:
          "Traditional Moon themes include: " +
          joinList(moonRecord?.data?.strengths) +
          ". These are symbolic interpretations, not verified " +
          "descriptions of your personality."
      },
      {
        title: "Communication and Understanding",
        content:
          "Rashi themes traditionally include: " +
          joinList(rashi.data.themes) +
          ". Use these ideas as prompts to reflect on listening, " +
          "clear communication and understanding other viewpoints."
      },
      {
        title: "Friendship and Kindness",
        content:
          "Strong connections are supported by kindness, " +
          "mutual respect, honesty and allowing each person " +
          "to maintain their own interests and friendships."
      },
      {
        title: "Nakshatra Reflection",
        content:
          `${profile.nakshatra} is traditionally associated with ` +
          joinList(nakshatra.data.themes) +
          ". Consider which of these themes feel meaningful " +
          "in your own experiences."
      },
      {
        title: "A Thought to Carry Forward",
        content:
          "A healthy connection should never require pressure, " +
          "fear or giving up your personal boundaries. " +
          "Take time to understand people through their real " +
          "actions rather than relying on an astrological reading."
      }
    ],

    recordedMoonPlacement: {
      rashi: moonPlacement.rashi,
      nakshatra: moonPlacement.nakshatra,
      pada: moonPlacement.pada ?? null
    },

    disclaimer:
      "This is a traditional astrology-inspired reflection " +
      "for entertainment and self-reflection. It cannot identify " +
      "a destined partner, establish another person's feelings " +
      "or predict relationship events. Astrology is not " +
      "scientifically verified."
  };
}

// ======================================
// KUNDALI MATCHING
// ======================================

function generateKundaliMatching(
  calculation,
  partnerCalculation,
  message
) {
  const personOne = getVerifiedMoonProfile(calculation);
  const personTwo = getVerifiedMoonProfile(partnerCalculation);

  const personOneRashi = findRecord(
    RASHI_INTERPRETATIONS,
    personOne.rashi
  );

  const personTwoRashi = findRecord(
    RASHI_INTERPRETATIONS,
    personTwo.rashi
  );

  const personOneNakshatra = findRecord(
    NAKSHATRA_INTERPRETATIONS,
    personOne.nakshatra
  );

  const personTwoNakshatra = findRecord(
    NAKSHATRA_INTERPRETATIONS,
    personTwo.nakshatra
  );

  if (
    !personOneRashi ||
    !personTwoRashi ||
    !personOneNakshatra ||
    !personTwoNakshatra
  ) {
    throw new Error(
      "Both verified Rashi and Nakshatra interpretations are required."
    );
  }

  const sameRashi =
    normalizeName(personOne.rashi) ===
    normalizeName(personTwo.rashi);

  const sameNakshatra =
    normalizeName(personOne.nakshatra) ===
    normalizeName(personTwo.nakshatra);

  const sharedRashiThemes = personOneRashi.data.themes
    ? toList(personOneRashi.data.themes).filter(theme =>
        toList(personTwoRashi.data.themes).some(
          other => normalizeName(theme) === normalizeName(other)
        )
      )
    : [];

  const sharedNakshatraThemes = toList(
    personOneNakshatra.data.themes
  ).filter(theme =>
    toList(personTwoNakshatra.data.themes).some(
      other => normalizeName(theme) === normalizeName(other)
    )
  );

  const sections = [
    {
      title: "Person One",
      content:
        `Moon Rashi: ${personOne.rashi}. ` +
        `Nakshatra: ${personOne.nakshatra}. ` +
        `Pada: ${personOne.pada ?? "Unavailable"}.`
    },
    {
      title: "Person Two",
      content:
        `Moon Rashi: ${personTwo.rashi}. ` +
        `Nakshatra: ${personTwo.nakshatra}. ` +
        `Pada: ${personTwo.pada ?? "Unavailable"}.`
    },
    {
      title: "Rashi Comparison",
      content: sameRashi
        ? "Both charts record the same Moon Rashi. " +
          "Traditional astrology may interpret this as " +
          "a shared symbolic sign theme."
        : "The charts record different Moon Rashis. " +
          "Their traditional themes can be explored as " +
          "different symbolic perspectives."
    },
    {
      title: "Nakshatra Comparison",
      content: sameNakshatra
        ? "Both charts record the same Moon Nakshatra. " +
          "This is a shared traditional Nakshatra classification."
        : "The charts record different Moon Nakshatras. " +
          "Their traditional themes can be explored as " +
          "different symbolic perspectives."
    },
    {
      title: "Shared Rashi Themes",
      content: sharedRashiThemes.length
        ? sharedRashiThemes.join(", ")
        : "No shared Rashi themes were identified."
    },
    {
      title: "Shared Nakshatra Themes",
      content: sharedNakshatraThemes.length
        ? sharedNakshatraThemes.join(", ")
        : "No shared Nakshatra themes were identified."
    },
    {
      title: "Practical Compatibility",
      content:
        "Astrology can provide a traditional framework for reflection. " +
        "Healthy relationships also depend on communication, " +
        "kindness, mutual respect, trust and personal boundaries."
    }
  ];

  return {
    success: true,
    feature: "kundali-matching",
    sections,
    gunaMilan: {
      calculated: false,
      score: null,
      maximumScore: 36,
      status: "Not calculated",
      explanation:
        "A verified Ashtakoota calculation requires all eight " +
        "traditional scoring tables and their rules. " +
        "No numerical Guna Milan score has been calculated."
    },
    disclaimer:
      "This is a traditional astrology interpretation, " +
      "not a scientifically proven compatibility assessment. " +
      "It should not determine relationship decisions."
  };
}


 // ======================================
 // TAROT READING ENGINE
 // ======================================



function generateTarotReading(question, selectedCards) {
  if (typeof question !== "string" || !question.trim()) {
    throw new Error("A Tarot question is required.");
  }

  if (!Array.isArray(selectedCards) || selectedCards.length !== 3) {
    throw new Error("Please select exactly three Tarot cards.");
  }

  const meanings = {
    "The Fool": "A symbol of fresh beginnings, curiosity and the courage to learn something unfamiliar. This card invites you to approach the situation with an open mind rather than letting fear make the decision.",
    "The Magician": "A symbol of creativity, initiative and making use of the resources already available to you. It encourages you to turn an idea into a practical first step.",
    "The High Priestess": "A symbol of reflection, patience and deeper understanding. It encourages you to pause, notice what you may be overlooking and avoid rushing into conclusions.",
    "The Empress": "A symbol of care, creativity and gradual growth. It highlights the importance of giving your goals, connections and responsibilities the attention they need.",
    "The Emperor": "A symbol of structure, responsibility and healthy boundaries. It suggests that clear priorities and a thoughtful plan can make a complicated situation easier to manage.",
    "The Hierophant": "A symbol of learning, established knowledge and guidance. It encourages you to learn from reliable sources and consider advice from people you trust.",
    "The Lovers": "A symbol of values, meaningful connections and choices. It asks you to consider whether your decisions reflect what matters to you and whether respect is present.",
    "The Chariot": "A symbol of determination, direction and self-discipline. It encourages you to stay focused on what matters instead of allowing distractions to control your next steps.",
    "Strength": "A symbol of patience, courage and emotional balance. It reminds you that responding calmly to difficulties can be more useful than reacting under pressure.",
    "The Hermit": "A symbol of quiet reflection and independent understanding. It encourages you to take time to think clearly while remaining open to useful guidance.",
    "Wheel of Fortune": "A symbol of changing circumstances and uncertainty. It reminds you that not everything is within your control, but your response and choices still matter.",
    "Justice": "A symbol of fairness, honesty and accountability. It encourages you to look at the facts, consider different perspectives and think about the consequences of your choices.",
    "The Hanged Man": "A symbol of patience and a different perspective. It suggests that stepping back and reconsidering your approach may reveal an option you had not noticed.",
    "Death": "A symbolic representation of endings, transitions and new chapters. It encourages you to recognise when an old approach is no longer useful and consider what could change.",
    "Temperance": "A symbol of balance, moderation and steady progress. It reminds you that combining patience with consistent effort can be more sustainable than rushing.",
    "The Devil": "A symbol of limiting habits, pressure and unhealthy patterns. It invites you to identify what is holding you back and consider healthier ways to respond.",
    "The Tower": "A symbol of unexpected change and reconsidering assumptions. If an approach is not working, this card invites you to examine why and rebuild your plan with better information.",
    "The Star": "A symbol of hope, encouragement and renewed confidence. It reminds you that a difficult period does not define your entire journey and that progress can begin with small steps.",
    "The Moon": "A symbol of uncertainty, emotions and incomplete information. It encourages you to distinguish between what you know, what you assume and what still needs clarification.",
    "The Sun": "A symbol of optimism, openness and positive growth. It encourages you to recognise your progress, stay curious and appreciate the things that are going well.",
    "Judgement": "A symbol of self-reflection, accountability and learning from experience. It encourages you to review past choices without being trapped by them.",
    "The World": "A symbol of completion, achievement and recognising how far you have come. It encourages you to appreciate completed efforts and think carefully about your next chapter."
  };

  const positions = ["Past", "Present", "Future"];

  const cards = selectedCards.map(card => {
    if (typeof card !== "string" || !meanings[card]) {
      throw new Error("One or more selected Tarot cards are invalid.");
    }
    return card;
  });

  if (new Set(cards).size !== 3) {
    throw new Error("Please select three different Tarot cards.");
  }

  const q = question.trim().toLowerCase();

  let topic = "general";

  if (/study|studies|exam|school|education|learning|marks|career|job|work/.test(q)) {
    topic = "study";
  } else if (/friend|friendship|relationship|love|partner|crush|family/.test(q)) {
    topic = "relationships";
  } else if (/decision|choice|choose|should i|what should|which/.test(q)) {
    topic = "decision";
  } else if (/confidence|future|growth|improve|myself|personal/.test(q)) {
    topic = "growth";
  }

  const topicGuidance = {
    study: {
      Past: "In your studies, reflect on the methods, routines and experiences that have shaped your learning so far.",
      Present: "For your current studies, consider your preparation, understanding and the subjects that need more attention.",
      Future: "For your academic progress, think about realistic goals, regular practice and a learning routine you can maintain."
    },
    relationships: {
      Past: "In your connections with others, reflect on previous experiences and what they taught you about trust and communication.",
      Present: "Consider whether your current interactions involve honesty, mutual respect and healthy boundaries.",
      Future: "Think about how patience, respectful communication and understanding could support healthier connections."
    },
    decision: {
      Past: "Consider what earlier decisions taught you and which lessons might be useful now.",
      Present: "Look carefully at the facts, available options and possible consequences before choosing.",
      Future: "Consider which next step best reflects your priorities and responsibilities."
    },
    growth: {
      Past: "Look at the experiences that have helped you develop skills, confidence and a better understanding of yourself.",
      Present: "Identify what you would genuinely like to improve and what you can realistically influence.",
      Future: "Consider small, consistent actions that could help you develop in the direction you want."
    },
    general: {
      Past: "Reflect on earlier experiences and the lessons that may still be relevant to your situation.",
      Present: "Look at your current circumstances carefully and identify what deserves your attention.",
      Future: "Consider constructive possibilities and the practical choices available to you."
    }
  };

  const sections = cards.map((card, index) => {
    const position = positions[index];

    return {
      title: position + " — " + card,
      content:
        meanings[card] + "\n\n" +
        topicGuidance[topic][position] + "\n\n" +
        "Reflection: Ask yourself how this card's message relates to your question: \"" +
        question.trim() + "\""
    };
  });

  const guidance = {
    study:
      "Your overall reflection points towards a combination of focus, patience and better organisation. Choose one subject or topic to work on, practise regularly and ask for help when something is unclear. Review your progress rather than expecting everything to change immediately.",

    relationships:
      "Your overall reflection highlights respect, honest communication and understanding. Give yourself time to understand the situation, respect other people's boundaries and avoid assuming that you know what someone else is thinking.",

    decision:
      "Your overall reflection encourages careful thinking instead of rushed decisions. Write down your options, check the information available and consider how each choice could affect you and others.",

    growth:
      "Your overall reflection encourages self-awareness and steady development. Choose one meaningful goal, identify a manageable first step and give yourself room to learn along the way.",

    general:
      "Your overall reflection encourages patience, self-awareness and thoughtful action. Consider what you can learn from the situation, what is within your control and which practical step makes sense next."
  };

  sections.push({
    title: "Your Overall Guidance",
    content: guidance[topic]
  });

  return {
    success: true,
    feature: "tarot",
    question: question.trim(),
    topic,
    cards,
    sections,
    disclaimer:
      "Tarot is a symbolic reflection and entertainment practice. It cannot reliably predict future events or determine another person's thoughts. Use reliable information and your own judgement when making real-life decisions.",
    engine: "Sai Nakshatra Local Interpretation Engine",
    engineVersion: "1.5.0"
  };
}



// ======================================
// MODULE EXPORTS
// ======================================

module.exports = {
  generateBirthChartReading,
  generatePersonalReading,
  generateWeeklyReflection,
  generateLoveHoroscope,
  generateKundaliMatching,
  generateTarotReading
};

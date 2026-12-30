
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
    "The Fool": "New beginnings, curiosity and openness to learning.",
    "The Magician": "Creativity, available resources and taking initiative.",
    "The High Priestess": "Reflection, patience and listening to your inner thoughts.",
    "The Empress": "Care, creativity, growth and nurturing important things.",
    "The Emperor": "Structure, responsibility and healthy boundaries.",
    "The Hierophant": "Learning, traditions and guidance from trusted people.",
    "The Lovers": "Values, meaningful connections and thoughtful choices.",
    "The Chariot": "Determination, focus and taking responsibility.",
    "Strength": "Patience, courage and responding calmly to challenges.",
    "The Hermit": "Quiet reflection, learning and understanding yourself.",
    "Wheel of Fortune": "Change, uncertainty and adapting to circumstances.",
    "Justice": "Fairness, honesty and considering consequences.",
    "The Hanged Man": "Pausing and seeing another perspective.",
    "Death": "Symbolic endings, transitions and making room for change.",
    "Temperance": "Balance, moderation and patience.",
    "The Devil": "Recognising unhealthy patterns, pressure and limiting habits.",
    "The Tower": "Unexpected change and reconsidering assumptions.",
    "The Star": "Hope, encouragement and rebuilding confidence.",
    "The Moon": "Uncertainty, emotions and separating assumptions from facts.",
    "The Sun": "Optimism, learning, openness and appreciating positive moments.",
    "Judgement": "Self-reflection and learning from experiences.",
    "The World": "Completion, achievement and recognising progress."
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

  const context = {
    study: {
      Past: "Think about previous learning experiences and which habits helped or distracted you.",
      Present: "Focus on your current preparation, understanding and the areas where you need support.",
      Future: "Consider setting realistic study goals and building consistent learning habits."
    },
    relationships: {
      Past: "Reflect on what past interactions have taught you about trust, respect and communication.",
      Present: "Consider how you feel, whether communication is clear and whether everyone's boundaries are respected.",
      Future: "Think about how honest communication and mutual respect could support healthier connections."
    },
    decision: {
      Past: "Look at previous choices and what you learned from their outcomes.",
      Present: "Consider the available information, possible consequences and your priorities before deciding.",
      Future: "Take time to compare your options and choose a responsible next step."
    },
    growth: {
      Past: "Recognise the experiences that have helped you learn and grow.",
      Present: "Identify one area where you would like to develop and what is within your control.",
      Future: "Focus on small, realistic actions that can support your personal development."
    },
    general: {
      Past: "Reflect on previous experiences and the lessons you can take from them.",
      Present: "Pay attention to your current circumstances and what deserves your attention.",
      Future: "Consider constructive possibilities and practical steps you can take."
    }
  };

  const sections = cards.map((card, index) => {
    const position = positions[index];

    return {
      title: position + " — " + card,
      content:
        meanings[card] + " " +
        context[topic][position] +
        " Consider how the meaning of this card connects with your question: " +
        question.trim()
    };
  });

  sections.push({
    title: "Your Guidance",
    content:
      topic === "study"
        ? "Build a realistic study routine, practise consistently and ask for help when a topic is difficult. Your progress comes from your own effort."
        : topic === "relationships"
        ? "Value mutual respect, clear communication and healthy boundaries. Avoid making assumptions about what another person thinks or feels."
        : topic === "decision"
        ? "Take time to understand your options, consider the consequences and make your decision using reliable information."
        : topic === "growth"
        ? "Choose one practical goal, give yourself time to learn and recognise the progress you make along the way."
        : "Use these cards as prompts to reflect on your situation. Focus on what you can learn and the practical choices available to you."
  });

  return {
    success: true,
    feature: "tarot",
    question: question.trim(),
    topic,
    cards,
    sections,
    disclaimer:
      "Tarot is a symbolic reflection and entertainment practice. It cannot reliably predict future events or determine another person's thoughts. Use your own judgement when making real-life decisions.",
    engine: "Sai Nakshatra Local Interpretation Engine",
    engineVersion: "1.4.0"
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

// ============================================
// SAI NAKSHATRA
// CORE INTERPRETATION ENGINE
// ============================================

const RASHI_INTERPRETATIONS = {
  Aries: {
    element: "Fire",
    quality: "Movable",
    themes: [
      "initiative",
      "courage",
      "independence",
      "enthusiasm"
    ],
    strengths: [
      "Willingness to begin new projects",
      "Direct communication",
      "Energy for taking initiative"
    ],
    challenges: [
      "Impatience",
      "Acting before considering alternatives",
      "Difficulty waiting for results"
    ]
  },

  Taurus: {
    element: "Earth",
    quality: "Fixed",
    themes: [
      "stability",
      "patience",
      "consistency",
      "practicality"
    ],
    strengths: [
      "Steady effort",
      "Practical thinking",
      "Appreciation of stability"
    ],
    challenges: [
      "Resistance to change",
      "Stubbornness",
      "Overattachment to routines"
    ]
  },

  Gemini: {
    element: "Air",
    quality: "Dual",
    themes: [
      "communication",
      "curiosity",
      "learning",
      "adaptability"
    ],
    strengths: [
      "Curiosity",
      "Communication",
      "Interest in new ideas"
    ],
    challenges: [
      "Scattered attention",
      "Restlessness",
      "Difficulty maintaining focus"
    ]
  },

  Cancer: {
    element: "Water",
    quality: "Movable",
    themes: [
      "care",
      "sensitivity",
      "family",
      "emotional awareness"
    ],
    strengths: [
      "Empathy",
      "Protective instincts",
      "Attention to emotional needs"
    ],
    challenges: [
      "Taking things personally",
      "Holding onto past experiences",
      "Mood sensitivity"
    ]
  },

  Leo: {
    element: "Fire",
    quality: "Fixed",
    themes: [
      "creativity",
      "confidence",
      "leadership",
      "expression"
    ],
    strengths: [
      "Creative expression",
      "Generosity",
      "Confidence in presenting ideas"
    ],
    challenges: [
      "Seeking excessive approval",
      "Pride",
      "Difficulty accepting criticism"
    ]
  },

  Virgo: {
    element: "Earth",
    quality: "Dual",
    themes: [
      "analysis",
      "organization",
      "service",
      "attention to detail"
    ],
    strengths: [
      "Analytical thinking",
      "Organization",
      "Careful planning"
    ],
    challenges: [
      "Overthinking",
      "Perfectionism",
      "Being overly critical"
    ]
  },

  Libra: {
    element: "Air",
    quality: "Movable",
    themes: [
      "balance",
      "cooperation",
      "harmony",
      "relationships"
    ],
    strengths: [
      "Diplomacy",
      "Cooperation",
      "Considering different viewpoints"
    ],
    challenges: [
      "Indecision",
      "Avoiding difficult conversations",
      "Depending too much on approval"
    ]
  },

  Scorpio: {
    element: "Water",
    quality: "Fixed",
    themes: [
      "depth",
      "determination",
      "research",
      "transformation"
    ],
    strengths: [
      "Persistence",
      "Interest in deeper subjects",
      "Determination"
    ],
    challenges: [
      "Suspicion",
      "Holding onto disagreements",
      "Difficulty trusting"
    ]
  },

  Sagittarius: {
    element: "Fire",
    quality: "Dual",
    themes: [
      "exploration",
      "knowledge",
      "optimism",
      "philosophy"
    ],
    strengths: [
      "Interest in learning",
      "Open-mindedness",
      "Enthusiasm for exploration"
    ],
    challenges: [
      "Overconfidence",
      "Restlessness",
      "Overlooking small details"
    ]
  },

  Capricorn: {
    element: "Earth",
    quality: "Movable",
    themes: [
      "discipline",
      "responsibility",
      "ambition",
      "structure"
    ],
    strengths: [
      "Long-term planning",
      "Persistence",
      "Responsibility"
    ],
    challenges: [
      "Excessive self-pressure",
      "Rigidity",
      "Overemphasis on achievement"
    ]
  },

  Aquarius: {
    element: "Air",
    quality: "Fixed",
    themes: [
      "innovation",
      "independence",
      "ideas",
      "community"
    ],
    strengths: [
      "Original thinking",
      "Interest in innovation",
      "Independent viewpoints"
    ],
    challenges: [
      "Emotional detachment",
      "Unpredictability",
      "Resistance to conventional approaches"
    ]
  },

  Pisces: {
    element: "Water",
    quality: "Dual",
    themes: [
      "imagination",
      "compassion",
      "intuition",
      "creativity"
    ],
    strengths: [
      "Imagination",
      "Compassion",
      "Creative thinking"
    ],
    challenges: [
      "Difficulty maintaining boundaries",
      "Escapism",
      "Unclear priorities"
    ]
  }
};

// ============================================
// NAKSHATRA INTERPRETATIONS
// ============================================

const NAKSHATRA_INTERPRETATIONS = {

  Ashwini: {
    themes: ["Initiative", "Speed", "New beginnings"],
    strengths: ["Enthusiasm", "Quick decisions", "Courage"],
    challenges: ["Impatience", "Rushing decisions"]
  },

  Bharani: {
    themes: ["Responsibility", "Transformation", "Discipline"],
    strengths: ["Determination", "Endurance", "Commitment"],
    challenges: ["Internal pressure", "Overcommitment"]
  },

  Krittika: {
    themes: ["Clarity", "Courage", "Refinement"],
    strengths: ["Directness", "Discrimination", "Leadership"],
    challenges: ["Harsh criticism", "Impatience"]
  },

  Rohini: {
    themes: ["Growth", "Creativity", "Nurturing"],
    strengths: ["Creativity", "Persistence", "Appreciation of beauty"],
    challenges: ["Attachment", "Possessiveness"]
  },

  Mrigashira: {
    themes: ["Curiosity", "Discovery", "Exploration"],
    strengths: ["Observation", "Learning", "Adaptability"],
    challenges: ["Restlessness", "Indecision"]
  },

  Ardra: {
    themes: ["Research", "Change", "Understanding"],
    strengths: ["Analytical thinking", "Persistence", "Curiosity"],
    challenges: ["Emotional intensity", "Overthinking"]
  },

  Punarvasu: {
    themes: ["Renewal", "Hope", "Growth"],
    strengths: ["Optimism", "Adaptability", "Resilience"],
    challenges: ["Inconsistency", "Repeated delays"]
  },

  Pushya: {
    themes: ["Care", "Guidance", "Responsibility"],
    strengths: ["Supportiveness", "Discipline", "Patience"],
    challenges: ["Overprotectiveness", "Excessive duty"]
  },

  Ashlesha: {
    themes: ["Insight", "Observation", "Depth"],
    strengths: ["Perception", "Strategic thinking", "Research"],
    challenges: ["Suspicion", "Overanalysis"]
  },

  Magha: {
    themes: ["Tradition", "Heritage", "Leadership"],
    strengths: ["Responsibility", "Respect for tradition", "Confidence"],
    challenges: ["Pride", "Attachment to status"]
  },

  PurvaPhalguni: {
    themes: ["Creativity", "Enjoyment", "Expression"],
    strengths: ["Artistic ability", "Warmth", "Sociability"],
    challenges: ["Procrastination", "Seeking approval"]
  },

  UttaraPhalguni: {
    themes: ["Commitment", "Cooperation", "Stability"],
    strengths: ["Reliability", "Organization", "Loyalty"],
    challenges: ["Overcommitment", "Rigidity"]
  },

  Hasta: {
    themes: ["Skill", "Craftsmanship", "Practicality"],
    strengths: ["Dexterity", "Organization", "Problem-solving"],
    challenges: ["Perfectionism", "Excessive control"]
  },

  Chitra: {
    themes: ["Design", "Beauty", "Innovation"],
    strengths: ["Creativity", "Vision", "Attention to appearance"],
    challenges: ["Perfectionism", "External validation"]
  },

  Swati: {
    themes: ["Independence", "Movement", "Flexibility"],
    strengths: ["Adaptability", "Self-reliance", "Communication"],
    challenges: ["Indecision", "Restlessness"]
  },

  Vishakha: {
    themes: ["Determination", "Goals", "Achievement"],
    strengths: ["Focus", "Persistence", "Ambition"],
    challenges: ["Overambition", "Impatience"]
  },

  Anuradha: {
    themes: ["Friendship", "Cooperation", "Devotion"],
    strengths: ["Teamwork", "Loyalty", "Organization"],
    challenges: ["Dependence on approval", "Emotional sensitivity"]
  },

  Jyeshtha: {
    themes: ["Responsibility", "Protection", "Leadership"],
    strengths: ["Resourcefulness", "Responsibility", "Experience"],
    challenges: ["Pressure", "Control"]
  },

  Mula: {
    themes: ["Investigation", "Foundations", "Discovery"],
    strengths: ["Research", "Determination", "Deep inquiry"],
    challenges: ["Disruption", "Overanalysis"]
  },

  PurvaAshadha: {
    themes: ["Confidence", "Expression", "Persistence"],
    strengths: ["Optimism", "Communication", "Determination"],
    challenges: ["Overconfidence", "Stubbornness"]
  },

  UttaraAshadha: {
    themes: ["Integrity", "Achievement", "Responsibility"],
    strengths: ["Leadership", "Discipline", "Reliability"],
    challenges: ["Rigidity", "Excessive responsibility"]
  },

  Shravana: {
    themes: ["Listening", "Knowledge", "Learning"],
    strengths: ["Communication", "Observation", "Study"],
    challenges: ["Overthinking", "Sensitivity to criticism"]
  },

  Dhanishta: {
    themes: ["Rhythm", "Community", "Achievement"],
    strengths: ["Teamwork", "Organization", "Creativity"],
    challenges: ["Comparison", "Restlessness"]
  },

  Shatabhisha: {
    themes: ["Research", "Independence", "Discovery"],
    strengths: ["Investigation", "Original thinking", "Observation"],
    challenges: ["Isolation", "Excessive analysis"]
  },

  PurvaBhadrapada: {
    themes: ["Idealism", "Reflection", "Determination"],
    strengths: ["Conviction", "Imagination", "Persistence"],
    challenges: ["Intensity", "Rigid beliefs"]
  },

  UttaraBhadrapada: {
    themes: ["Patience", "Wisdom", "Stability"],
    strengths: ["Composure", "Persistence", "Reflection"],
    challenges: ["Slow decisions", "Emotional reserve"]
  },

  Revati: {
    themes: ["Compassion", "Completion", "Guidance"],
    strengths: ["Kindness", "Creativity", "Supportiveness"],
    challenges: ["Overgiving", "Difficulty with boundaries"]
  }
};

// ============================================
// PLANET INTERPRETATIONS
// ============================================

const PLANET_INTERPRETATIONS = {

  Sun: {
    represents: "Identity, confidence and personal direction",
    strengths: ["Leadership", "Purpose", "Self-expression"],
    challenges: ["Pride", "Need for recognition"]
  },

  Moon: {
    represents: "Emotions, habits and mental responses",
    strengths: ["Empathy", "Adaptability", "Emotional awareness"],
    challenges: ["Sensitivity", "Changing moods"]
  },

  Mars: {
    represents: "Action, courage and determination",
    strengths: ["Initiative", "Energy", "Persistence"],
    challenges: ["Impatience", "Conflict"]
  },

  Mercury: {
    represents: "Communication, reasoning and learning",
    strengths: ["Analysis", "Communication", "Curiosity"],
    challenges: ["Overthinking", "Scattered attention"]
  },

  Jupiter: {
    represents: "Knowledge, expansion and traditional wisdom",
    strengths: ["Learning", "Generosity", "Perspective"],
    challenges: ["Overconfidence", "Excess"]
  },

  Venus: {
    represents: "Creativity, harmony and appreciation",
    strengths: ["Artistic expression", "Cooperation", "Refinement"],
    challenges: ["Indulgence", "Approval-seeking"]
  },

  Saturn: {
    represents: "Discipline, patience and responsibility",
    strengths: ["Persistence", "Structure", "Reliability"],
    challenges: ["Delay", "Rigidity", "Excessive pressure"]
  },

  Rahu: {
    represents: "Ambition, unconventional interests and worldly desires",
    strengths: ["Innovation", "Curiosity", "Experimentation"],
    challenges: ["Restlessness", "Excessive ambition"]
  },

  Ketu: {
    represents: "Detachment, introspection and spiritual inquiry",
    strengths: ["Reflection", "Investigation", "Independence"],
    challenges: ["Disconnection", "Uncertainty"]
  },

  Uranus: {
    represents: "Innovation and unexpected change in modern astrology",
    strengths: ["Originality", "Experimentation"],
    challenges: ["Unpredictability"]
  },

  Neptune: {
    represents: "Imagination and idealism in modern astrology",
    strengths: ["Creativity", "Inspiration"],
    challenges: ["Unclear expectations"]
  },

  Pluto: {
    represents: "Transformation and deep change in modern astrology",
    strengths: ["Persistence", "Reflection"],
    challenges: ["Intensity", "Resistance to change"]
  }
};

// ============================================
// GENERAL INTERPRETATION HELPERS
// ============================================

function getRashiInterpretation(rashi) {
  return RASHI_INTERPRETATIONS[rashi] || null;
}

function getNakshatraInterpretation(nakshatra) {
  return NAKSHATRA_INTERPRETATIONS[nakshatra] || null;
}

function getPlanetInterpretation(planet) {
  return PLANET_INTERPRETATIONS[planet] || null;
}

// ============================================
// BUILD BIRTH PROFILE INTERPRETATION
// ============================================

function buildBirthProfile(calculation) {

  if (
    !calculation ||
    calculation.success !== true
  ) {
    return {
      success: false,
      error: "A successful birth chart calculation is required."
    };
  }

  const rashi = calculation.rashi;
  const nakshatra = calculation.nakshatra;
  const pada = calculation.pada;

  const ascendant =
    calculation.ascendant || null;

  const rashiData =
    getRashiInterpretation(rashi);

  const nakshatraData =
    getNakshatraInterpretation(nakshatra);

  if (!rashiData || !nakshatraData) {
    return {
      success: false,
      error: "The supplied Rashi or Nakshatra is not supported."
    };
  }

  return {
    success: true,

    profile: {
      rashi,
      nakshatra,
      pada,

      rashiInterpretation: rashiData,

      nakshatraInterpretation: nakshatraData,

      ascendant: ascendant
        ? {
            rashi: ascendant.rashi || null,
            nakshatra: ascendant.nakshatra || null,
            pada: ascendant.pada || null
          }
        : null
    },

    disclaimer:
      "Traditional astrology interpretation for reflection and entertainment, not a scientifically established prediction."
  };
}

// ============================================
// EXPORTS
// ============================================

module.exports = {
  RASHI_INTERPRETATIONS,
  NAKSHATRA_INTERPRETATIONS,
  PLANET_INTERPRETATIONS,

  getRashiInterpretation,
  getNakshatraInterpretation,
  getPlanetInterpretation,

  buildBirthProfile
};

const {
  buildBirthProfile,
  getPlanetInterpretation,
  getRashiInterpretation,
  getNakshatraInterpretation
} = require("./interpretation");

function normalizeName(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[\s_-]/g, "");
}

function getPlanetData(calculation) {
  return calculation?.chart?.planets || {};
}

function getPlacement(planet) {
  if (!planet || typeof planet !== "object") return null;

  return {
    rashi: planet.rashi || "Unknown",
    nakshatra: planet.nakshatra || "Unknown",
    house: Number(planet.house) || null
  };
}

function getSafeInterpretation(type, name) {
  if (!name || name === "Unknown") return null;

  if (type === "rashi") {
    return getRashiInterpretation(name);
  }

  if (type === "nakshatra") {
    const direct = getNakshatraInterpretation(name);

    if (direct) return direct;

    const normalized = normalizeName(name);

    const aliases = {
      purvaphalguni: "PurvaPhalguni",
      uttaraphalguni: "UttaraPhalguni",
      purvashada: "PurvaAshadha",
      uttarashada: "UttaraAshadha",
      purvabhadrapada: "PurvaBhadrapada",
      uttarabhadrapada: "UttaraBhadrapada"
    };

    return getNakshatraInterpretation(
      aliases[normalized] || name
    );
  }

  return null;
}

function buildProfileSummary(calculation) {
  const profile = buildBirthProfile(calculation);

  if (!profile) {
    throw new Error("A valid birth chart calculation is required.");
  }

  return {
    rashi: profile.rashi,
    nakshatra: profile.nakshatra,
    pada: profile.pada,
    ascendant: profile.ascendant
  };
}

function generateBirthChartInterpretation(calculation) {
  const profile = buildProfileSummary(calculation);

  const rashiInfo = getSafeInterpretation("rashi", profile.rashi);
  const nakshatraInfo = getSafeInterpretation(
    "nakshatra",
    profile.nakshatra
  );

  const planets = getPlanetData(calculation);

  const sections = [];

  sections.push({
    title: "Your Rashi",
    placement: profile.rashi,
    interpretation: rashiInfo || {
      description: "Your Moon sign is an important part of traditional Vedic astrology."
    }
  });

  sections.push({
    title: "Your Nakshatra",
    placement: profile.nakshatra,
    pada: profile.pada,
    interpretation: nakshatraInfo || {
      description: "Your Nakshatra represents a traditional lunar birth-star classification."
    }
  });

  sections.push({
    title: "Your Ascendant",
    placement: profile.ascendant || "Not available",
    interpretation:
      "In traditional Vedic astrology, the Ascendant represents the way a person approaches new experiences and interacts with the world."
  });

  const planetaryHighlights = [];

  for (const [name, rawPlacement] of Object.entries(planets)) {
    const placement = getPlacement(rawPlacement);

    if (!placement) continue;

    const planetInfo = getPlanetInterpretation(name);

    planetaryHighlights.push({
      planet: name,
      rashi: placement.rashi,
      nakshatra: placement.nakshatra,
      house: placement.house,
      interpretation: planetInfo || {
        description: "This planetary placement can be explored through traditional astrological symbolism."
      }
    });
  }

  return {
    success: true,
    type: "birth-chart-interpretation",
    profile,
    sections,
    planetaryHighlights,
    disclaimer:
      "This reading describes traditional astrological interpretations for learning and reflection. It is not a scientifically verified prediction."
  };
}

function generatePersonalHoroscope(calculation) {
  const profile = buildProfileSummary(calculation);

  const rashiInfo = getSafeInterpretation("rashi", profile.rashi);
  const nakshatraInfo = getSafeInterpretation(
    "nakshatra",
    profile.nakshatra
  );

  return {
    success: true,
    type: "personal-horoscope",
    profile,

    sections: [
      {
        title: "Your Nature",
        content: rashiInfo?.description ||
          "Your Rashi is traditionally used as one part of your astrological profile."
      },
      {
        title: "Your Nakshatra Influence",
        content: nakshatraInfo?.description ||
          "Your Nakshatra offers another traditional perspective on your personality."
      },
      {
        title: "Studies and Learning",
        content:
          "Focus on understanding concepts instead of rushing through tasks. Consistent practice, curiosity and asking questions can support your learning."
      },
      {
        title: "Family and Friendships",
        content:
          "Clear communication, patience and respect can help you maintain positive relationships with family and friends."
      },
      {
        title: "Personal Growth",
        content:
          "Use your strengths thoughtfully. Treat challenges as opportunities to learn, and avoid judging your progress against someone else's."
      },
      {
        title: "Wellbeing",
        content:
          "Maintain a balanced routine, get sufficient rest and make time for activities you enjoy."
      },
      {
        title: "Practical Guidance",
        content:
          "Choose one meaningful goal, divide it into smaller tasks and work on it consistently."
      }
    ],

    disclaimer:
      "This is a traditional astrology-inspired reflection, not a guaranteed prediction or a substitute for practical decision-making."
  };
}

function generateWeeklyHoroscope(calculation) {
  const profile = buildProfileSummary(calculation);

  const rashiInfo = getSafeInterpretation("rashi", profile.rashi);

  return {
    success: true,
    type: "weekly-horoscope",
    profile,

    period: "General weekly reflection",

    sections: [
      {
        title: "Week Ahead",
        content:
          "Use this week to organise your priorities and make steady progress towards your goals."
      },
      {
        title: "Learning and Work",
        content:
          "A planned approach may help you manage responsibilities. Give important tasks enough time and attention."
      },
      {
        title: "Relationships",
        content:
          "Listening carefully and communicating respectfully can make interactions smoother."
      },
      {
        title: "Personal Development",
        content:
          "Try learning something useful or improving a habit through small, realistic steps."
      },
      {
        title: "Your Rashi Theme",
        content: rashiInfo?.description ||
          "Your Rashi is traditionally considered one element of your weekly astrological reflection."
      },
      {
        title: "Weekly Reminder",
        content:
          "Stay patient, keep realistic goals and remember that your choices matter more than predictions."
      }
    ],

    disclaimer:
      "This is a general reflective reading based on birth-chart symbolism. It does not calculate live planetary transits or predict specific events."
  };
}

module.exports = {
  generateBirthChartInterpretation,
  generatePersonalHoroscope,
  generateWeeklyHoroscope
};

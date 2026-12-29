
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
    const aliases = {
      purvaphalguni: "PurvaPhalguni",
      uttaraphalguni: "UttaraPhalguni",
      purvashada: "PurvaAshadha",
      uttarashada: "UttaraAshadha",
      purvabhadrapada: "PurvaBhadrapada",
      uttarabhadrapada: "UttaraBhadrapada"
    };

    const normalized = normalizeName(name);

    return getNakshatraInterpretation(
      aliases[normalized] || name
    );
  }

  return null;
}

function buildProfileSummary(calculation) {
  const result = buildBirthProfile(calculation);

  if (!result || result.success !== true || !result.profile) {
    throw new Error("A valid birth chart calculation is required.");
  }

  const profile = result.profile;

  return {
    rashi: profile.rashi,
    nakshatra: profile.nakshatra,
    pada: profile.pada,
    ascendant: profile.ascendant?.rashi || null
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
  const planetaryHighlights = [];

  for (const [name, rawPlacement] of Object.entries(planets)) {
    const placement = getPlacement(rawPlacement);

    if (!placement) continue;

    planetaryHighlights.push({
      planet: name,
      ...placement,
      interpretation: getPlanetInterpretation(name) || null
    });
  }

  return {
    success: true,
    type: "birth-chart-interpretation",
    profile,

    sections: [
      {
        title: "Your Rashi",
        content: rashiInfo?.description ||
          "Your Moon sign is an important part of traditional Vedic astrology."
      },
      {
        title: "Your Nakshatra",
        content: nakshatraInfo?.description ||
          "Your Nakshatra represents a traditional lunar birth-star classification."
      },
      {
        title: "Your Ascendant",
        content: profile.ascendant
          ? `Your Ascendant is ${profile.ascendant}. In traditional Vedic astrology, it represents how you approach new experiences.`
          : "Your Ascendant information is not available."
      }
    ],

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
          "Focus on understanding concepts instead of rushing. Consistent practice and curiosity can support your learning."
      },
      {
        title: "Family and Friendships",
        content:
          "Clear communication, patience and respect can help maintain positive relationships."
      },
      {
        title: "Personal Growth",
        content:
          "Use your strengths thoughtfully. Treat challenges as opportunities to learn."
      },
      {
        title: "Wellbeing",
        content:
          "Maintain a balanced routine, get sufficient rest and make time for activities you enjoy."
      },
      {
        title: "Practical Guidance",
        content:
          "Choose one meaningful goal, divide it into smaller tasks and work consistently."
      }
    ],

    disclaimer:
      "This is a traditional astrology-inspired reflection, not a guaranteed prediction."
  };
}

function generateWeeklyHoroscope(calculation) {
  const profile = buildProfileSummary(calculation);
  const rashiInfo = getSafeInterpretation("rashi", profile.rashi);

  return {
    success: true,
    type: "weekly-horoscope",
    profile,

    sections: [
      {
        title: "Week Ahead",
        content:
          "Use this week to organise your priorities and make steady progress."
      },
      {
        title: "Learning and Work",
        content:
          "A planned approach may help you manage responsibilities."
      },
      {
        title: "Relationships",
        content:
          "Listening carefully and communicating respectfully can make interactions smoother."
      },
      {
        title: "Personal Development",
        content:
          "Try learning something useful or improving a habit through small steps."
      },
      {
        title: "Your Rashi Theme",
        content: rashiInfo?.description ||
          "Your Rashi is traditionally considered one element of your weekly reflection."
      },
      {
        title: "Weekly Reminder",
        content:
          "Stay patient, keep realistic goals and remember that your choices matter."
      }
    ],

    disclaimer:
      "This is a general reflective reading. It does not calculate live planetary transits or predict specific events."
  };
}

module.exports = {
  generateBirthChartInterpretation,
  generatePersonalHoroscope,
  generateWeeklyHoroscope
};


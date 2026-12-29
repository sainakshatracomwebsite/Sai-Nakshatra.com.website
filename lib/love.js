const {
  buildBirthProfile,
  getRashiInterpretation,
  getNakshatraInterpretation
} = require("./interpretation");

function normalizeName(value) {
  return String(value || "").replace(/[\s_-]/g, "");
}

function getNakshatra(name) {
  const aliases = {
    PurvaPhalguni: "PurvaPhalguni",
    UttaraPhalguni: "UttaraPhalguni",
    PurvaAshadha: "PurvaAshadha",
    UttaraAshadha: "UttaraAshadha",
    PurvaBhadrapada: "PurvaBhadrapada",
    UttaraBhadrapada: "UttaraBhadrapada"
  };

  const key = normalizeName(name);

  return getNakshatraInterpretation(aliases[key] || name);
}

function generateLoveHoroscope(calculation) {
  if (!calculation || calculation.success !== true) {
    throw new Error("A valid birth chart calculation is required.");
  }

  const profile = buildBirthProfile(calculation);

  if (!profile) {
    throw new Error("Unable to build the birth profile.");
  }

  const rashiInfo = getRashiInterpretation(profile.rashi);
  const nakshatraInfo = getNakshatra(profile.nakshatra);

  return {
    success: true,
    type: "love-horoscope",

    profile: {
      rashi: profile.rashi,
      nakshatra: profile.nakshatra,
      pada: profile.pada
    },

    sections: [
      {
        title: "Your Relationship Nature",
        content: rashiInfo?.description ||
          "Your Rashi is traditionally considered one part of your personality profile."
      },
      {
        title: "Your Emotional Side",
        content: nakshatraInfo?.description ||
          "Your Nakshatra provides a traditional symbolic perspective on emotional expression."
      },
      {
        title: "Communication",
        content:
          "Honest communication and listening carefully can help build understanding in friendships and relationships."
      },
      {
        title: "Trust and Respect",
        content:
          "Healthy relationships grow through mutual respect, honesty, patience and personal boundaries."
      },
      {
        title: "Friendship",
        content:
          "Appreciate people who encourage you, respect your choices and support your personal growth."
      },
      {
        title: "Your Guidance",
        content:
          "Take your time getting to know people. Avoid rushing important decisions or assuming that astrology determines someone's feelings."
      }
    ],

    disclaimer:
      "This is a traditional astrology-inspired reflection. It cannot determine another person's feelings or guarantee relationship outcomes."
  };
}

module.exports = {
  generateLoveHoroscope
};

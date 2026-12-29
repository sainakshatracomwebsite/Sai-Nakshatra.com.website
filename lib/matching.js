const {
  buildBirthProfile,
  getRashiInterpretation,
  getNakshatraInterpretation
} = require("./interpretation");

function normalizeName(value) {
  return String(value || "").toLowerCase().replace(/[\s_-]/g, "");
}

function getProfile(calculation) {
  if (!calculation || calculation.success !== true) {
    throw new Error("Both birth charts must be calculated successfully.");
  }

  const profile = buildBirthProfile(calculation);

  if (!profile) {
    throw new Error("Unable to read a birth profile.");
  }

  return {
    rashi: profile.rashi,
    nakshatra: profile.nakshatra,
    pada: profile.pada
  };
}

function describePerson(profile, label) {
  const rashi = getRashiInterpretation(profile.rashi);
  const nakshatra = getNakshatraInterpretation(profile.nakshatra);

  return {
    label,
    rashi: {
      name: profile.rashi,
      interpretation: rashi || null
    },
    nakshatra: {
      name: profile.nakshatra,
      pada: profile.pada,
      interpretation: nakshatra || null
    }
  };
}

function generateKundaliMatching(
  firstCalculation,
  secondCalculation
) {
  const first = getProfile(firstCalculation);
  const second = getProfile(secondCalculation);

  const sameRashi =
    normalizeName(first.rashi) === normalizeName(second.rashi);

  const sameNakshatra =
    normalizeName(first.nakshatra) === normalizeName(second.nakshatra);

  return {
    success: true,
    type: "kundali-matching",

    people: [
      describePerson(first, "Person 1"),
      describePerson(second, "Person 2")
    ],

    comparison: {
      sameRashi,
      sameNakshatra,
      rashiComparison:
        sameRashi
          ? "Both charts have the same Moon sign."
          : "The charts have different Moon signs.",
      nakshatraComparison:
        sameNakshatra
          ? "Both charts have the same birth Nakshatra."
          : "The charts have different birth Nakshatras."
    },

    ashtakoota: {
      calculated: false,
      totalPoints: null,
      maximumPoints: 36,
      reason:
        "A verified Ashtakoota calculation requires additional traditional compatibility data. No score has been invented."
    },

    guidance: [
      "A healthy relationship depends on communication and mutual respect.",
      "Astrological matching should not decide someone's future.",
      "Individual values, understanding and personal boundaries matter."
    ],

    disclaimer:
      "This is a limited traditional chart comparison, not a verified compatibility score or a prediction of relationship success."
  };
}

module.exports = {
  generateKundaliMatching
};

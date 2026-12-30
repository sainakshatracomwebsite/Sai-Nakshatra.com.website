
const NAKSHATRA_SPAN = 360 / 27;
const PADA_SPAN = NAKSHATRA_SPAN / 4;

const TOTAL_DASHA_YEARS = 120;
const YEAR_MS = 365.2425 * 24 * 60 * 60 * 1000;

const DASHA_SEQUENCE = [
  { lord: "Ketu", years: 7 },
  { lord: "Venus", years: 20 },
  { lord: "Sun", years: 6 },
  { lord: "Moon", years: 10 },
  { lord: "Mars", years: 7 },
  { lord: "Rahu", years: 18 },
  { lord: "Jupiter", years: 16 },
  { lord: "Saturn", years: 19 },
  { lord: "Mercury", years: 17 }
];

const NAKSHATRAS = [
  "Ashwini",
  "Bharani",
  "Krittika",
  "Rohini",
  "Mrigashira",
  "Ardra",
  "Punarvasu",
  "Pushya",
  "Ashlesha",
  "Magha",
  "Purva Phalguni",
  "Uttara Phalguni",
  "Hasta",
  "Chitra",
  "Swati",
  "Vishakha",
  "Anuradha",
  "Jyeshtha",
  "Mula",
  "Purva Ashadha",
  "Uttara Ashadha",
  "Shravana",
  "Dhanishta",
  "Shatabhisha",
  "Purva Bhadrapada",
  "Uttara Bhadrapada",
  "Revati"
];

// ======================================
// DATE HELPERS
// ======================================

function addYears(date, years) {
  return new Date(
    date.getTime() + years * YEAR_MS
  );
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function getDashaIndex(lord) {
  return DASHA_SEQUENCE.findIndex(
    item => item.lord === lord
  );
}

// ======================================
// ANTARDASHA CALCULATION
// ======================================

function calculateAntardashas(
  majorLord,
  majorStartDate,
  majorDurationYears,
  cutoffDate = null
) {
  const majorIndex = getDashaIndex(majorLord);

  if (majorIndex < 0) {
    throw new Error("Invalid Mahadasha lord.");
  }

  if (
    !(majorStartDate instanceof Date) ||
    Number.isNaN(majorStartDate.getTime())
  ) {
    throw new Error("Invalid Mahadasha start date.");
  }

  const majorEndDate = addYears(
    majorStartDate,
    majorDurationYears
  );

  const periods = [];

  let currentDate = majorStartDate;

  for (let i = 0; i < 9; i++) {
    const sequenceIndex =
      (majorIndex + i) % DASHA_SEQUENCE.length;

    const subLord = DASHA_SEQUENCE[sequenceIndex];

    const durationYears =
      majorDurationYears *
      subLord.years /
      TOTAL_DASHA_YEARS;

    const naturalEnd = addYears(
      currentDate,
      durationYears
    );

    const visibleStart =
      cutoffDate && currentDate < cutoffDate
        ? cutoffDate
        : currentDate;

    const visibleEnd =
      naturalEnd > majorEndDate
        ? majorEndDate
        : naturalEnd;

    if (visibleEnd > visibleStart) {
      periods.push({
        lord: subLord.lord,

        durationYears: Number(
          (
            (visibleEnd.getTime() -
              visibleStart.getTime()) /
            YEAR_MS
          ).toFixed(6)
        ),

        startDate: formatDate(visibleStart),
        endDate: formatDate(visibleEnd),

        isPartial:
          visibleStart.getTime() !==
          currentDate.getTime()
      });
    }

    currentDate = naturalEnd;
  }

  return periods;
}

// ======================================
// VIMSHOTTARI DASHA CALCULATION
// ======================================

function calculateVimshottariDasha(
  moonLongitude,
  birthDate
) {
  // Validate Moon longitude.

  if (
    typeof moonLongitude !== "number" ||
    !Number.isFinite(moonLongitude) ||
    moonLongitude < 0 ||
    moonLongitude >= 360
  ) {
    throw new Error(
      "Moon longitude must be between 0 and 360 degrees."
    );
  }

  // Validate birth date.

  const birth = new Date(birthDate);

  if (
    !birthDate ||
    Number.isNaN(birth.getTime())
  ) {
    throw new Error("A valid birth date is required.");
  }

  // Find Nakshatra.

  const nakshatraIndex = Math.floor(
    moonLongitude / NAKSHATRA_SPAN
  );

  const positionInNakshatra =
    moonLongitude -
    nakshatraIndex * NAKSHATRA_SPAN;

  const progress =
    positionInNakshatra / NAKSHATRA_SPAN;

  const pada = Math.min(
    4,
    Math.floor(
      positionInNakshatra / PADA_SPAN
    ) + 1
  );

  // Determine starting Mahadasha.

  const startingIndex =
    nakshatraIndex % DASHA_SEQUENCE.length;

  const startingDasha =
    DASHA_SEQUENCE[startingIndex];

  const elapsedAtBirth =
    startingDasha.years * progress;

  const balanceAtBirth =
    startingDasha.years - elapsedAtBirth;

  // First Mahadasha began before birth.
  const firstStartDate = addYears(
    birth,
    -elapsedAtBirth
  );

  const mahadashas = [];

  let currentStartDate = firstStartDate;

  // Calculate nine major periods.

  for (let i = 0; i < 9; i++) {
    const sequenceIndex =
      (startingIndex + i) %
      DASHA_SEQUENCE.length;

    const dasha =
      DASHA_SEQUENCE[sequenceIndex];

    const durationYears =
      dasha.years;

    const startDate = currentStartDate;

    const endDate = addYears(
      startDate,
      durationYears
    );

    const isFirstPeriod = i === 0;

    const antardashas =
      calculateAntardashas(
        dasha.lord,
        startDate,
        durationYears,
        isFirstPeriod ? birth : null
      );

    mahadashas.push({
      lord: dasha.lord,

      durationYears,

      startDate: formatDate(startDate),
      endDate: formatDate(endDate),

      isFirstPeriod,

      antardashas
    });

    currentStartDate = endDate;
  }

  return {
    system: "Vimshottari Dasha",

    calculationType:
      "Traditional sidereal Moon-based calculation",

    yearConvention:
      "365.2425-day mean tropical year approximation",

    moonLongitude,

    nakshatra:
      NAKSHATRAS[nakshatraIndex],

    nakshatraIndex:
      nakshatraIndex + 1,

    pada,

    startingDashaLord:
      startingDasha.lord,

    elapsedAtBirthYears:
      Number(elapsedAtBirth.toFixed(6)),

    balanceAtBirthYears:
      Number(balanceAtBirth.toFixed(6)),

    birthDate:
      formatDate(birth),

    mahadashas,

    disclaimer:
      "This is a traditional Vedic astrology calculation. " +
      "Astrological periods are symbolic interpretive frameworks, " +
      "not scientifically verified predictors of future events."
  };
}

// ======================================
// EXPORTS
// ======================================

module.exports = {
  calculateVimshottariDasha,
  calculateAntardashas
};


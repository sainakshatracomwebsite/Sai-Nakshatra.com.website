
const NAKSHATRA_SPAN = 360 / 27;
const PADA_SPAN = NAKSHATRA_SPAN / 4;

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
  "Ashwini", "Bharani", "Krittika",
  "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha",
  "Magha", "Purva Phalguni", "Uttara Phalguni",
  "Hasta", "Chitra", "Swati",
  "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha",
  "Shravana", "Dhanishta", "Shatabhisha",
  "Purva Bhadrapada", "Uttara Bhadrapada",
  "Revati"
];

const YEAR_MS = 365.2425 * 24 * 60 * 60 * 1000;

function addYears(date, years) {
  return new Date(date.getTime() + years * YEAR_MS);
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function calculateVimshottariDasha(moonLongitude, birthDate) {
  if (
    typeof moonLongitude !== "number" ||
    !Number.isFinite(moonLongitude) ||
    moonLongitude < 0 ||
    moonLongitude >= 360
  ) {
    throw new Error("Moon longitude must be between 0 and 360 degrees.");
  }

  const birth = new Date(birthDate);

  if (!birthDate || Number.isNaN(birth.getTime())) {
    throw new Error("A valid birth date is required.");
  }

  const nakshatraIndex = Math.floor(
    moonLongitude / NAKSHATRA_SPAN
  );

  const positionInNakshatra =
    moonLongitude - nakshatraIndex * NAKSHATRA_SPAN;

  const progress =
    positionInNakshatra / NAKSHATRA_SPAN;

  const pada =
    Math.min(4, Math.floor(positionInNakshatra / PADA_SPAN) + 1);

  const startingIndex = nakshatraIndex % 9;
  const startingDasha = DASHA_SEQUENCE[startingIndex];

  const balanceAtBirth =
    startingDasha.years * (1 - progress);

  const periods = [];
  let currentDate = birth;

  for (let i = 0; i < 9; i++) {
    const sequenceIndex =
      (startingIndex + i) % DASHA_SEQUENCE.length;

    const dasha = DASHA_SEQUENCE[sequenceIndex];

    const durationYears =
      i === 0 ? balanceAtBirth : dasha.years;

    const endDate = addYears(currentDate, durationYears);

    periods.push({
      lord: dasha.lord,
      durationYears: Number(durationYears.toFixed(6)),
      startDate: formatDate(currentDate),
      endDate: formatDate(endDate),
      isFirstPeriod: i === 0
    });

    currentDate = endDate;
  }

  return {
    system: "Vimshottari Dasha",
    calculationType: "Traditional sidereal Moon-based calculation",
    nakshatra: NAKSHATRAS[nakshatraIndex],
    nakshatraIndex: nakshatraIndex + 1,
    pada,
    startingDashaLord: startingDasha.lord,
    balanceAtBirthYears: Number(balanceAtBirth.toFixed(6)),
    periods,
    disclaimer:
      "Traditional Vedic astrology interpretation only. " +
      "Dasha periods do not scientifically establish or guarantee future events."
  };
}

module.exports = {
  calculateVimshottariDasha
};


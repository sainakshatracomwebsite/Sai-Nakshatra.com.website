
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

function addYears(date, years) {
  return new Date(date.getTime() + years * YEAR_MS);
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function getDashaIndex(lord) {
  return DASHA_SEQUENCE.findIndex(item => item.lord === lord);
}

function calculateAntardashas(majorLord, startDate, durationYears, elapsedYears = 0) {
  const majorIndex = getDashaIndex(majorLord);

  if (majorIndex < 0) {
    throw new Error("Invalid Mahadasha lord.");
  }

  const periods = [];
  let currentDate = addYears(startDate, -elapsedYears);
  let elapsed = 0;

  for (let i = 0; i < 9; i++) {
    const index = (majorIndex + i) % 9;
    const subLord = DASHA_SEQUENCE[index];

    const fullDuration =
      durationYears * subLord.years / TOTAL_DASHA_YEARS;

    const endElapsed = elapsed + fullDuration;

    if (endElapsed > elapsedYears + 0.0000001) {
      const skippedYears = Math.max(0, elapsedYears - elapsed);
      const remainingYears = fullDuration - skippedYears;

      if (remainingYears > 0) {
        const subStart = addYears(startDate, Math.max(0, elapsed - elapsedYears));
        const subEnd = addYears(subStart, remainingYears);

        periods.push({
          lord: subLord.lord,
          durationYears: Number(remainingYears.toFixed(6)),
          startDate: formatDate(subStart),
          endDate: formatDate(subEnd),
          isPartial: skippedYears > 0
        });
      }
    }

    elapsed = endElapsed;
  }

  return periods;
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

  const pada = Math.min(
    4,
    Math.floor(positionInNakshatra / PADA_SPAN) + 1
  );

  const startingIndex = nakshatraIndex % 9;
  const startingDasha = DASHA_SEQUENCE[startingIndex];

  const elapsedAtBirth =
    startingDasha.years * progress;

  const balanceAtBirth =
    startingDasha.years - elapsedAtBirth;

  const mahadashas = [];
  let currentDate = birth;

  for (let i = 0; i < 9; i++) {
    const sequenceIndex =
      (startingIndex + i) % DASHA_SEQUENCE.length;

    const dasha = DASHA_SEQUENCE[sequenceIndex];

    const durationYears =
      i === 0 ? balanceAtBirth : dasha.years;

    const elapsedYears =
      i === 0 ? elapsedAtBirth : 0;

    const endDate = addYears(currentDate, durationYears);

    mahadashas.push({
      lord: dasha.lord,
      durationYears: Number(durationYears.toFixed(6)),
      startDate: formatDate(currentDate),
      endDate: formatDate(endDate),
      isFirstPeriod: i === 0,
      antardashas: calculateAntardashas(
        dasha.lord,
        currentDate,
        dasha.years,
        elapsedYears
      )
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
    mahadashas,
    disclaimer:
      "Traditional Vedic astrology interpretation only. " +
      "These periods do not scientifically establish or guarantee future events."
  };
}

module.exports = {
  calculateVimshottariDasha,
  calculateAntardashas
};


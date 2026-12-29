
const RASHIS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces"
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

function normalizeLongitude(value) {
  return ((value % 360) + 360) % 360;
}

function getRashiNakshatra(longitude) {
  if (
    typeof longitude !== "number" ||
    !Number.isFinite(longitude)
  ) {
    throw new Error("Invalid planetary longitude.");
  }

  const position = normalizeLongitude(longitude);

  const rashiIndex = Math.floor(position / 30);

  const nakshatraSize = 360 / 27;
  const padaSize = nakshatraSize / 4;

  const nakshatraIndex = Math.floor(
    position / nakshatraSize
  );

  const positionInNakshatra =
    position - nakshatraIndex * nakshatraSize;

  const pada =
    Math.floor(positionInNakshatra / padaSize) + 1;

  return {
    longitude: position,
    rashi: RASHIS[rashiIndex],
    nakshatra: NAKSHATRAS[nakshatraIndex],
    pada
  };
}

module.exports = {
  getRashiNakshatra,
  RASHIS,
  NAKSHATRAS
};


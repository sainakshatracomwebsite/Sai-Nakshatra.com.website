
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

function normalizeLongitude(value) {
  return ((value % 360) + 360) % 360;
}

function getWholeSignHouse(planetLongitude, ascendantLongitude) {
  if (
    !Number.isFinite(planetLongitude) ||
    !Number.isFinite(ascendantLongitude)
  ) {
    throw new Error("Invalid planetary or Ascendant longitude.");
  }

  const planetSign = Math.floor(
    normalizeLongitude(planetLongitude) / 30
  );

  const ascendantSign = Math.floor(
    normalizeLongitude(ascendantLongitude) / 30
  );

  return ((planetSign - ascendantSign + 12) % 12) + 1;
}

function calculateWholeSignHouses(planets, ascendantLongitude) {
  if (!planets || typeof planets !== "object") {
    throw new Error("Planetary positions are required.");
  }

  const ascendantSign = Math.floor(
    normalizeLongitude(ascendantLongitude) / 30
  );

  const houses = {};

  for (let i = 0; i < 12; i++) {
    const signIndex = (ascendantSign + i) % 12;

    houses[i + 1] = {
      house: i + 1,
      rashi: RASHIS[signIndex],
      planets: []
    };
  }

  const planetHouses = {};

  for (const [name, longitude] of Object.entries(planets)) {
    const house = getWholeSignHouse(
      longitude,
      ascendantLongitude
    );

    houses[house].planets.push(name);
    planetHouses[name] = house;
  }

  return {
    houseSystem: "Vedic Whole Sign",
    ascendantRashi: RASHIS[ascendantSign],
    houses,
    planetHouses
  };
}

module.exports = {
  calculateWholeSignHouses,
  getWholeSignHouse,
  RASHIS
};



const Astronomy = require("astronomy-engine");

const PLANETS = {
  Sun: Astronomy.Body.Sun,
  Moon: Astronomy.Body.Moon,
  Mercury: Astronomy.Body.Mercury,
  Venus: Astronomy.Body.Venus,
  Mars: Astronomy.Body.Mars,
  Jupiter: Astronomy.Body.Jupiter,
  Saturn: Astronomy.Body.Saturn,
  Uranus: Astronomy.Body.Uranus,
  Neptune: Astronomy.Body.Neptune,
  Pluto: Astronomy.Body.Pluto
};

function normalizeLongitude(value) {
  return ((value % 360) + 360) % 360;
}

function calculatePlanetaryLongitudes(dateInput) {
  const date = new Date(dateInput);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date supplied.");
  }

  const planets = {};

  for (const [name, body] of Object.entries(PLANETS)) {
    const longitude = Astronomy.EclipticLongitude(body, date);

    planets[name] = {
      tropicalLongitude: normalizeLongitude(longitude)
    };
  }

  return {
    success: true,
    calculationSystem: "Astronomy Engine",
    coordinateSystem: "Tropical",
    timestamp: date.toISOString(),
    planets
  };
}

module.exports = {
  calculatePlanetaryLongitudes,
  normalizeLongitude
};


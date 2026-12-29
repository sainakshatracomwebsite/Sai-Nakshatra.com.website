
const Astronomy = require("astronomy-engine");

const PLANETS = {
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

// Approximate mean ascending lunar node (Meeus polynomial).
function calculateMeanNode(date) {
  const julianDate =
    2440587.5 + date.getTime() / 86400000;

  const T = (julianDate - 2451545.0) / 36525;

  const omega =
    125.04452 -
    1934.136261 * T +
    0.0020708 * T * T +
    (T * T * T) / 450000;

  return normalizeLongitude(omega);
}

function calculatePlanetaryLongitudes(dateInput) {
  const date = new Date(dateInput);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date supplied.");
  }

  const planets = {};

  // Sun: apparent geocentric ecliptic position.
  const sun = Astronomy.SunPosition(date);

  planets.Sun = {
    tropicalLongitude: normalizeLongitude(sun.elon),
    eclipticLatitude: sun.elat
  };

  // Moon: geocentric ecliptic position.
  const moon = Astronomy.EclipticGeoMoon(date);

  planets.Moon = {
    tropicalLongitude: normalizeLongitude(moon.lon),
    eclipticLatitude: moon.lat
  };

  // Other planets.
  for (const [name, body] of Object.entries(PLANETS)) {
    const vector = Astronomy.GeoVector(body, date, true);
    const ecliptic = Astronomy.Ecliptic(vector);

    planets[name] = {
      tropicalLongitude: normalizeLongitude(ecliptic.elon),
      eclipticLatitude: ecliptic.elat
    };
  }

  // Rahu: mean ascending lunar node.
  const rahuLongitude = calculateMeanNode(date);

  planets.Rahu = {
    tropicalLongitude: rahuLongitude,
    eclipticLatitude: 0,
    nodeType: "mean ascending lunar node"
  };

  // Ketu: opposite point of Rahu.
  planets.Ketu = {
    tropicalLongitude: normalizeLongitude(rahuLongitude + 180),
    eclipticLatitude: 0,
    nodeType: "mean descending lunar node"
  };

  return {
    success: true,
    calculationSystem: "Astronomy Engine",
    coordinateSystem: "Geocentric tropical ecliptic",
    nodeModel: "Approximate mean lunar node",
    timestamp: date.toISOString(),
    planets
  };
}

module.exports = {
  calculatePlanetaryLongitudes,
  normalizeLongitude
};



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

  // Other planets: geocentric equatorial vectors
  // converted into ecliptic coordinates.
  for (const [name, body] of Object.entries(PLANETS)) {
    const vector = Astronomy.GeoVector(body, date, true);
    const ecliptic = Astronomy.Ecliptic(vector);

    planets[name] = {
      tropicalLongitude: normalizeLongitude(ecliptic.elon),
      eclipticLatitude: ecliptic.elat
    };
  }

  return {
    success: true,
    calculationSystem: "Astronomy Engine",
    coordinateSystem: "Geocentric tropical ecliptic",
    timestamp: date.toISOString(),
    planets
  };
}

module.exports = {
  calculatePlanetaryLongitudes,
  normalizeLongitude
};


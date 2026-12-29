
const Astronomy = require("astronomy-engine");

function normalizeLongitude(value) {
  return ((value % 360) + 360) % 360;
}

function calculateAscendant({
  dateUTC,
  latitude,
  longitude
}) {
  const date = new Date(dateUTC);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid UTC birth date.");
  }

  if (
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90
  ) {
    throw new Error("Invalid latitude.");
  }

  if (
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("Invalid longitude.");
  }

  const jd = 2440587.5 + date.getTime() / 86400000;
  const T = (jd - 2451545.0) / 36525;

  // Mean obliquity of the ecliptic, in degrees.
  const obliquity =
    23.439291111 -
    0.013004167 * T -
    0.000000164 * T ** 2 +
    0.000000504 * T ** 3;

  const epsilon = obliquity * Math.PI / 180;
  const phi = latitude * Math.PI / 180;

  // Greenwich apparent sidereal time in hours.
  const gast = Astronomy.SiderealTime(date);

  // Local apparent sidereal angle in radians.
  const theta =
    normalizeLongitude(gast * 15 + longitude) *
    Math.PI / 180;

  const A = Math.cos(phi) * Math.cos(theta);

  const B =
    Math.cos(phi) * Math.cos(epsilon) * Math.sin(theta) +
    Math.sin(phi) * Math.sin(epsilon);

  let ascendant = Math.atan2(-A, B) * 180 / Math.PI;

  ascendant = normalizeLongitude(ascendant);

  // Select the eastern horizon intersection.
  const lambda = ascendant * Math.PI / 180;

  const eastComponent =
    -Math.cos(lambda) * Math.sin(theta) +
    Math.sin(lambda) * Math.cos(epsilon) * Math.cos(theta);

  if (eastComponent < 0) {
    ascendant = normalizeLongitude(ascendant + 180);
  }

  return {
    tropicalLongitude: ascendant,
    latitude,
    longitude,
    calculationSystem: "Astronomy Engine + GAST",
    timestamp: date.toISOString()
  };
}

module.exports = {
  calculateAscendant,
  normalizeLongitude
};


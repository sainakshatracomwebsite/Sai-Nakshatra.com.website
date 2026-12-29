
function normalizeLongitude(value) {
  return ((value % 360) + 360) % 360;
}

function calculateLahiriAyanamsa(dateInput) {
  const date = new Date(dateInput);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date supplied.");
  }

  // Julian centuries from J2000.0
  const jd = 2440587.5 + date.getTime() / 86400000;
  const T = (jd - 2451545.0) / 36525;

  // Modern Lahiri mean ayanamsha.
  // Coefficients are in arcseconds.
  const meanArcseconds =
    85885.53 +
    5028.796195 * T +
    1.1054348 * T ** 2 +
    0.00007964 * T ** 3 -
    0.00023857 * T ** 4 -
    0.0000000383 * T ** 5;

  // Approximate nutation in longitude (arcseconds).
  const omega =
    (125.04452 -
      1934.136261 * T +
      0.0020708 * T ** 2 +
      T ** 3 / 450000) *
    Math.PI / 180;

  const sunLongitude =
    (280.4665 + 36000.7698 * T) * Math.PI / 180;

  const moonLongitude =
    (218.3165 + 481267.8813 * T) * Math.PI / 180;

  const nutationArcseconds =
    -17.20 * Math.sin(omega) -
    1.32 * Math.sin(2 * sunLongitude) -
    0.23 * Math.sin(2 * moonLongitude) +
    0.21 * Math.sin(2 * omega);

  const meanDegrees = meanArcseconds / 3600;
  const trueDegrees =
    (meanArcseconds + nutationArcseconds) / 3600;

  return {
    system: "Lahiri IAE",
    meanAyanamsa: meanDegrees,
    nutationArcseconds,
    trueAyanamsa: normalizeLongitude(trueDegrees),
    timestamp: date.toISOString()
  };
}

function tropicalToSidereal(longitude, ayanamsa) {
  return normalizeLongitude(longitude - ayanamsa);
}

module.exports = {
  calculateLahiriAyanamsa,
  tropicalToSidereal,
  normalizeLongitude
};


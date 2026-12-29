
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

  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new Error("Invalid latitude.");
  }

  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error("Invalid longitude.");
  }

  const time = Astronomy.MakeTime(date);

  // Greenwich Apparent Sidereal Time.
  const gast = Astronomy.SiderealTime(date);

  // Local apparent sidereal angle.
  const ramc = normalizeLongitude(gast * 15 + longitude);

  // True obliquity of the ecliptic of date.
  const epsilon =
    Astronomy.e_tilt(time).tobl * Math.PI / 180;

  const theta = ramc * Math.PI / 180;
  const phi = latitude * Math.PI / 180;

  const y = Math.cos(theta);

  const x = -(
    Math.sin(theta) * Math.cos(epsilon) +
    Math.tan(phi) * Math.sin(epsilon)
  );

  const tropicalLongitude = normalizeLongitude(
    Math.atan2(y, x) * 180 / Math.PI
  );

  return {
    tropicalLongitude,
    latitude,
    longitude,
    calculationSystem: "Astronomy Engine GAST and true obliquity",
    timestamp: date.toISOString()
  };
}

module.exports = {
  calculateAscendant,
  normalizeLongitude
};



const {
  calculatePlanetaryLongitudes
} = require("../lib/astronomy");

const {
  calculateLahiriAyanamsa,
  tropicalToSidereal
} = require("../lib/ayanamsa");

const {
  getRashiNakshatra
} = require("../lib/zodiac");

const {
  calculateAscendant
} = require("../lib/ascendant");

const {
  calculateWholeSignHouses
} = require("../lib/houses");

// ======================================
// TIMEZONE CONVERSION
// ======================================

function getZonedParts(date, timeZone) {
  const formatter = new Intl.DateTimeFormat(
    "en-CA-u-ca-gregory-nu-latn",
    {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    }
  );

  const parts = Object.fromEntries(
    formatter
      .formatToParts(date)
      .filter(part => part.type !== "literal")
      .map(part => [part.type, Number(part.value)])
  );

  return parts;
}

function makeUtcMillis(year, month, day, hours, minutes) {
  const date = new Date(0);

  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(hours, minutes, 0, 0);

  return date.getTime();
}

function zonedLocalTimeToUtc({
  year,
  month,
  day,
  hours,
  minutes,
  timeZone
}) {
  const desiredTime = makeUtcMillis(
    year,
    month,
    day,
    hours,
    minutes
  );

  let guess = desiredTime;

  for (let i = 0; i < 5; i++) {
    const parts = getZonedParts(
      new Date(guess),
      timeZone
    );

    const representedTime = makeUtcMillis(
      parts.year,
      parts.month,
      parts.day,
      parts.hour,
      parts.minute
    );

    const offset = representedTime - guess;
    const nextGuess = desiredTime - offset;

    if (nextGuess === guess) {
      break;
    }

    guess = nextGuess;
  }

  // Verify that the resulting UTC instant maps back
  // to the exact requested local date and time.
  const check = getZonedParts(
    new Date(guess),
    timeZone
  );

  if (
    check.year !== year ||
    check.month !== month ||
    check.day !== day ||
    check.hour !== hours ||
    check.minute !== minutes
  ) {
    throw new Error(
      "This birth time could not be resolved in the selected timezone."
    );
  }

  return new Date(guess);
}

// ======================================
// MAIN API
// ======================================

module.exports = async function handler(req, res) {

  const allowedOrigins = [
    "https://sainakshatracomwebsite.github.io",
    "https://sai-nakshatracomwebsite.vercel.app"
  ];

  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.setHeader(
      "Access-Control-Allow-Origin",
      origin
    );
  }

  res.setHeader("Vary", "Origin");

  res.setHeader(
    "Access-Control-Allow-Methods",
    "POST, OPTIONS"
  );

  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Use POST to submit birth details."
    });
  }

  try {

    // ==================================
    // INPUT VALIDATION
    // ==================================

    const {
      birthDate,
      birthTime,
      birthPlace
    } = req.body || {};

    if (
      typeof birthDate !== "string" ||
      typeof birthTime !== "string" ||
      typeof birthPlace !== "string" ||
      !birthPlace.trim()
    ) {
      return res.status(400).json({
        success: false,
        error: "Please provide date, time and birthplace."
      });
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(birthDate) ||
      !/^\d{2}:\d{2}$/.test(birthTime)
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid birth date or time format."
      });
    }

    const [year, month, day] =
      birthDate.split("-").map(Number);

    const [hours, minutes] =
      birthTime.split(":").map(Number);

    const dateCheck = new Date(0);

    dateCheck.setUTCFullYear(
      year,
      month - 1,
      day
    );

    dateCheck.setUTCHours(0, 0, 0, 0);

    if (
      year < 1900 ||
      year > 9999 ||
      dateCheck.getUTCFullYear() !== year ||
      dateCheck.getUTCMonth() !== month - 1 ||
      dateCheck.getUTCDate() !== day ||
      hours > 23 ||
      minutes > 59
    ) {
      return res.status(400).json({
        success: false,
        error: "Please enter a valid birth date and time."
      });
    }

    // ==================================
    // BIRTHPLACE GEOCODING
    // ==================================

    const geoUrl =
      "https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(birthPlace.trim()) +
      "&count=1&language=en&format=json";

    const geoResponse = await fetch(geoUrl);

    if (!geoResponse.ok) {
      throw new Error("Birthplace lookup service failed.");
    }

    const geoData = await geoResponse.json();

    const place = geoData.results?.[0];

    if (
      !place ||
      !Number.isFinite(place.latitude) ||
      !Number.isFinite(place.longitude) ||
      !place.timezone
    ) {
      return res.status(400).json({
        success: false,
        error: "Birthplace could not be found. Try a more specific city."
      });
    }

    // ==================================
    // LOCAL BIRTH TIME TO UTC
    // ==================================

    const dateUTC = zonedLocalTimeToUtc({
      year,
      month,
      day,
      hours,
      minutes,
      timeZone: place.timezone
    });

    // ==================================
    // PLANETARY CALCULATIONS
    // ==================================

    const astronomy =
      calculatePlanetaryLongitudes(dateUTC);

    const ayanamsa =
      calculateLahiriAyanamsa(dateUTC);

    const planets = {};
    const siderealLongitudes = {};

    for (const [name, position] of Object.entries(
      astronomy.planets
    )) {

      const tropicalLongitude =
        position.tropicalLongitude;

      const siderealLongitude =
        tropicalToSidereal(
          tropicalLongitude,
          ayanamsa.trueAyanamsa
        );

      const classification =
        getRashiNakshatra(siderealLongitude);

      siderealLongitudes[name] =
        siderealLongitude;

      planets[name] = {
        tropicalLongitude,
        siderealLongitude,
        eclipticLatitude: position.eclipticLatitude,
        rashi: classification.rashi,
        nakshatra: classification.nakshatra,
        pada: classification.pada
      };
    }

    // ==================================
    // ASCENDANT CALCULATION
    // ==================================

    const ascendantTropical =
      calculateAscendant({
        dateUTC,
        latitude: place.latitude,
        longitude: place.longitude
      });

    const ascendantSidereal =
      tropicalToSidereal(
        ascendantTropical.tropicalLongitude,
        ayanamsa.trueAyanamsa
      );

    const ascendantClassification =
      getRashiNakshatra(ascendantSidereal);

    const ascendant = {
      tropicalLongitude:
        ascendantTropical.tropicalLongitude,

      siderealLongitude:
        ascendantSidereal,

      longitude:
        ascendantSidereal,

      rashi:
        ascendantClassification.rashi,

      nakshatra:
        ascendantClassification.nakshatra,

      pada:
        ascendantClassification.pada
    };

    // ==================================
    // WHOLE SIGN HOUSES
    // ==================================

    const houseData =
      calculateWholeSignHouses(
        siderealLongitudes,
        ascendantSidereal
      );

    for (const [name, planet] of Object.entries(planets)) {
      planet.house =
        houseData.planetHouses[name];
    }

    // ==================================
    // MOON RESULTS
    // ==================================

    const moon = planets.Moon;

    if (!moon) {
      throw new Error(
        "Moon position could not be calculated."
      );
    }

    // ==================================
    // FINAL CHART
    // ==================================

    const chart = {
      calculationSystem:
        "Astronomy Engine with approximate Lahiri ayanamsa",

      coordinateSystem:
        "Geocentric sidereal ecliptic",

      timestampUTC:
        dateUTC.toISOString(),

      timezone:
        place.timezone,

      ayanamsa: {
        system: ayanamsa.system,
        meanAyanamsa: ayanamsa.meanAyanamsa,
        trueAyanamsa: ayanamsa.trueAyanamsa,
        nutationArcseconds:
          ayanamsa.nutationArcseconds
      },

      planets,

      ascendant,

      houseSystem:
        houseData.houseSystem,

      houses:
        houseData.houses,

      planetHouses:
        houseData.planetHouses
    };

    // ==================================
    // RESPONSE
    // ==================================

    return res.status(200).json({
      success: true,

      rashi: moon.rashi,

      nakshatra: moon.nakshatra,

      pada: moon.pada,

      ascendant,

      chart
    });

  } catch (error) {

    console.error(
      "Calculation API error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      error:
        "Something went wrong during birth chart calculation."
    });

  }

};


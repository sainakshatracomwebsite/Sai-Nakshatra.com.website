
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

const {
  calculateVimshottariDasha
} = require("../lib/astrology-calculator");

module.exports = async function handler(req, res) {
  const allowedOrigins = [
    "https://sainakshatracomwebsite.github.io",
    "https://sai-nakshatracomwebsite.vercel.app"
  ];

  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }

  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  try {
    const {
      birthDate,
      birthTime,
      birthPlace
    } = req.body || {};

    // ======================================
    // INPUT VALIDATION
    // ======================================

    if (!birthDate || !birthTime || !birthPlace) {
      return res.status(400).json({
        success: false,
        message: "Birth date, birth time and birth place are required."
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      return res.status(400).json({
        success: false,
        message: "Birth date must use YYYY-MM-DD format."
      });
    }

    if (!/^\d{2}:\d{2}$/.test(birthTime)) {
      return res.status(400).json({
        success: false,
        message: "Birth time must use HH:MM format."
      });
    }

    const [year, month, day] = birthDate.split("-").map(Number);
    const [hour, minute] = birthTime.split(":").map(Number);

    const dateCheck = new Date(Date.UTC(year, month - 1, day));

    if (
      dateCheck.getUTCFullYear() !== year ||
      dateCheck.getUTCMonth() !== month - 1 ||
      dateCheck.getUTCDate() !== day ||
      hour > 23 ||
      minute > 59
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid birth date or birth time."
      });
    }

    const place = String(birthPlace).trim();

    if (!place || place.length > 200) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid birth place."
      });
    }

    // ======================================
    // GEOCODING
    // ======================================

    const geoResponse = await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(place) +
      "&count=1&language=en&format=json"
    );

    if (!geoResponse.ok) {
      throw new Error("Birth place lookup failed.");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Birth place could not be found."
      });
    }

    const location = geoData.results[0];

    const latitude = location.latitude;
    const longitude = location.longitude;
    const timezone = location.timezone;

    if (!timezone) {
      throw new Error("Timezone information is unavailable.");
    }

    // ======================================
    // LOCAL TIME TO UTC
    // ======================================

    function zonedLocalTimeToUtc(
      year,
      month,
      day,
      hour,
      minute,
      timeZone
    ) {
      const target = Date.UTC(
        year,
        month - 1,
        day,
        hour,
        minute
      );

      let utcGuess = target;

      for (let i = 0; i < 4; i++) {
        const parts = new Intl.DateTimeFormat("en-GB", {
          timeZone,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23"
        }).formatToParts(new Date(utcGuess));

        const values = {};

        for (const part of parts) {
          if (part.type !== "literal") {
            values[part.type] = Number(part.value);
          }
        }

        const represented = Date.UTC(
          values.year,
          values.month - 1,
          values.day,
          values.hour,
          values.minute
        );

        utcGuess += target - represented;
      }

      return new Date(utcGuess);
    }

    const dateUTC = zonedLocalTimeToUtc(
      year,
      month,
      day,
      hour,
      minute,
      timezone
    );

    if (Number.isNaN(dateUTC.getTime())) {
      throw new Error("Could not resolve birth date and time.");
    }

    // ======================================
    // AYANAMSA
    // ======================================

    const ayanamsaData = calculateLahiriAyanamsa(dateUTC);

    if (
      !ayanamsaData ||
      typeof ayanamsaData.trueAyanamsa !== "number" ||
      !Number.isFinite(ayanamsaData.trueAyanamsa)
    ) {
      throw new Error("Invalid Lahiri ayanamsa calculation.");
    }

    // IMPORTANT:
    // Pass the numeric ayanamsa, not the entire object.
    const ayanamsa = ayanamsaData.trueAyanamsa;

    // ======================================
    // PLANETARY CALCULATIONS
    // ======================================

    const astronomyResult = calculatePlanetaryLongitudes(
      dateUTC
    );

    if (
      !astronomyResult ||
      !astronomyResult.success ||
      !astronomyResult.planets
    ) {
      throw new Error("Planetary calculation failed.");
    }

    const planetaryData = astronomyResult.planets;

    const planets = {};

    for (const [planetName, planetData] of Object.entries(
      planetaryData
    )) {
      const tropicalLongitude = planetData.tropicalLongitude;

      if (
        typeof tropicalLongitude !== "number" ||
        !Number.isFinite(tropicalLongitude)
      ) {
        throw new Error(
          `Invalid tropical longitude for ${planetName}.`
        );
      }

      const siderealLongitude = tropicalToSidereal(
        tropicalLongitude,
        ayanamsa
      );

      if (
        typeof siderealLongitude !== "number" ||
        !Number.isFinite(siderealLongitude)
      ) {
        throw new Error(
          `Invalid sidereal longitude for ${planetName}.`
        );
      }

      const zodiacData = getRashiNakshatra(
        siderealLongitude
      );

      planets[planetName] = {
        tropicalLongitude,
        siderealLongitude,
        eclipticLatitude: planetData.eclipticLatitude,
        ...zodiacData
      };
    }

    // ======================================
    // MOON
    // ======================================

    const moon = planets.Moon;

    if (!moon) {
      throw new Error("Moon position could not be calculated.");
    }

    // ======================================
    // ASCENDANT
    // ======================================

    const ascendant = calculateAscendant(
      dateUTC,
      latitude,
      longitude,
      ayanamsa
    );

    // ======================================
    // HOUSES
    // ======================================

    const houseData = calculateWholeSignHouses(
      ascendant,
      planets
    );

    // ======================================
    // VIMSHOTTARI DASHA
    // ======================================

    const dasha = calculateVimshottariDasha(
      moon.siderealLongitude,
      birthDate
    );

    // ======================================
    // CHART
    // ======================================

    const chart = {
      birthDetails: {
        birthDate,
        birthTime,
        birthPlace: place,
        latitude,
        longitude,
        timezone,
        utcDateTime: dateUTC.toISOString()
      },

      ayanamsa,

      ayanamsaDetails: ayanamsaData,

      planets,

      moon,

      ascendant,

      houses: houseData.houses,

      planetHouses: houseData.planetHouses
    };

    // ======================================
    // RESPONSE
    // ======================================

    return res.status(200).json({
      success: true,
      rashi: moon.rashi,
      nakshatra: moon.nakshatra,
      pada: moon.pada,
      ascendant,
      dasha,
      chart,

      disclaimer:
        "Astrological interpretations are traditional symbolic perspectives, not scientifically verified predictions."
    });

  } catch (error) {
    console.error("Birth chart calculation error:", error);

    return res.status(500).json({
      success: false,
      message: "Birth chart calculation failed.",
      error: "Please check the birth details and try again."
    });
  }
};


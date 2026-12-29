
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

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  try {
    const date = new Date();

    const tropical = calculatePlanetaryLongitudes(date);
    const ayanamsa = calculateLahiriAyanamsa(date);

    const planets = {};

    for (const [name, data] of Object.entries(tropical.planets)) {
      const siderealLongitude = tropicalToSidereal(
        data.tropicalLongitude,
        ayanamsa.trueAyanamsa
      );

      planets[name] = getRashiNakshatra(
        siderealLongitude
      );
    }

    return res.status(200).json({
      success: true,
      message: "Rashi, Nakshatra and Pada calculated!",
      ayanamsa: ayanamsa.trueAyanamsa,
      planets
    });
  } catch (error) {
    console.error("Zodiac test failed:", error);

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};


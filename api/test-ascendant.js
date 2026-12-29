
const {
  calculateAscendant
} = require("../lib/ascendant");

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
    // Test data only — not a real person's birth details.
    const dateUTC = "2000-01-01T12:00:00.000Z";
    const latitude = 23.3441;
    const longitude = 85.3096;

    const tropical = calculateAscendant({
      dateUTC,
      latitude,
      longitude
    });

    const ayanamsa = calculateLahiriAyanamsa(dateUTC);

    const siderealLongitude = tropicalToSidereal(
      tropical.tropicalLongitude,
      ayanamsa.trueAyanamsa
    );

    const classification = getRashiNakshatra(
      siderealLongitude
    );

    return res.status(200).json({
      success: true,
      message: "Ascendant calculation completed!",
      tropicalLongitude: tropical.tropicalLongitude,
      ayanamsa: ayanamsa.trueAyanamsa,
      siderealLongitude,
      lagna: classification
    });
  } catch (error) {
    console.error("Ascendant test failed:", error);

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};


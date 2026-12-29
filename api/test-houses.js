
const {
  calculatePlanetaryLongitudes
} = require("../lib/astronomy");

const {
  calculateLahiriAyanamsa,
  tropicalToSidereal
} = require("../lib/ayanamsa");

const {
  calculateAscendant
} = require("../lib/ascendant");

const {
  calculateWholeSignHouses
} = require("../lib/houses");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  try {
    // Test data only.
    const dateUTC = "2000-01-01T12:00:00.000Z";
    const latitude = 23.3441;
    const longitude = 85.3096;

    const tropical = calculatePlanetaryLongitudes(dateUTC);
    const ayanamsa = calculateLahiriAyanamsa(dateUTC);

    const ascendant = calculateAscendant({
      dateUTC,
      latitude,
      longitude
    });

    const siderealAscendant = tropicalToSidereal(
      ascendant.tropicalLongitude,
      ayanamsa.trueAyanamsa
    );

    const siderealPlanets = {};

    for (const [name, data] of Object.entries(tropical.planets)) {
      siderealPlanets[name] = tropicalToSidereal(
        data.tropicalLongitude,
        ayanamsa.trueAyanamsa
      );
    }

    const result = calculateWholeSignHouses(
      siderealPlanets,
      siderealAscendant
    );

    return res.status(200).json({
      success: true,
      message: "Whole Sign house calculation completed!",
      ayanamsa: ayanamsa.trueAyanamsa,
      siderealAscendant,
      ...result
    });
  } catch (error) {
    console.error("House test failed:", error);

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};



const {
  calculatePlanetaryLongitudes
} = require("../lib/astronomy");

const {
  calculateLahiriAyanamsa,
  tropicalToSidereal
} = require("../lib/ayanamsa");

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

    const siderealPlanets = {};

    for (const [name, data] of Object.entries(tropical.planets)) {
      siderealPlanets[name] = {
        tropicalLongitude: data.tropicalLongitude,
        siderealLongitude: tropicalToSidereal(
          data.tropicalLongitude,
          ayanamsa.trueAyanamsa
        )
      };
    }

    return res.status(200).json({
      success: true,
      message: "Sidereal conversion completed!",
      ayanamsa: ayanamsa.trueAyanamsa,
      planets: siderealPlanets
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};


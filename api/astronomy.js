
const {
  calculatePlanetaryLongitudes
} = require("../lib/astronomy");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  try {
    const result = calculatePlanetaryLongitudes(new Date());

    return res.status(200).json({
      success: true,
      message: "Astronomy engine is working!",
      ...result
    });
  } catch (error) {
    console.error("Astronomy test failed:", error);

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};



const {
  calculateLahiriAyanamsa
} = require("../lib/ayanamsa");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  try {
    const result = calculateLahiriAyanamsa(new Date());

    return res.status(200).json({
      success: true,
      message: "Lahiri calculation completed!",
      ...result
    });
  } catch (error) {
    console.error("Ayanamsa test failed:", error);

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

